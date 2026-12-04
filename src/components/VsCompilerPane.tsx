import { registerCSharpIntelliSense } from "../utils/csharpIntelliSense";
import React, { useEffect, useRef, useState } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import type * as Monaco from 'monaco-editor';
import { api } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import type { CompilerErrorDto, ExecutionResultDto } from '../types/api';

interface Props {
  problemId?: number;
  starterCode: string;
  defaultInput?: string;
  externalCode?: string | null;
  onCodeChange?: (code: string) => void;
  liveDiagnostics?: boolean;
  allowProgramMain?: boolean;
}

function prepareExecutableCode(rawCode: string, allowProgramMain: boolean): string {
  if (!allowProgramMain) return rawCode;
  if (/\bSolve\s*\(/.test(rawCode)) return rawCode;

  const mainMatch = rawCode.match(
    /(?:public\s+|private\s+|internal\s+)?static\s+(?:async\s+)?(?:void|Task|string|int)\s+Main\s*\([^)]*\)\s*\{([\s\S]*?)\n\s*\}/
  );

  if (!mainMatch) return rawCode;

  const mainBody = mainMatch[1];
  const isAsync = /\basync\s+static\s+Task\b/.test(mainMatch[0]);
  const wrapper = isAsync
    ? `\npublic class Solution\n{\n    public string Solve(string input)\n    {\n        return SolveAsync(input).GetAwaiter().GetResult();\n    }\n    private static async System.Threading.Tasks.Task<string> SolveAsync(string input)\n    {\n${mainBody}\n        return string.Empty;\n    }\n}\n`
    : `\npublic class Solution\n{\n    public string Solve(string input)\n    {\n${mainBody}\n        return string.Empty;\n    }\n}\n`;

  return `${rawCode}\n${wrapper}`;
}

function isMainOnlyDiagnostic(err: CompilerErrorDto, allowProgramMain: boolean, code: string): boolean {
  if (!allowProgramMain || /\bSolve\s*\(/.test(code)) return false;
  return /CS5001/.test(err.code) || /program does not contain a static 'Main' method/i.test(err.message);
}

export const VsCompilerPane: React.FC<Props> = ({
  problemId,
  starterCode,
  defaultInput = '',
  externalCode,
  onCodeChange,
  liveDiagnostics = false,
  allowProgramMain = false,
}) => {
  const { isDark } = useTheme();
  const [code, setCode] = useState(starterCode);
  const [customInput, setCustomInput] = useState(defaultInput);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [checkingLive, setCheckingLive] = useState(false);
  const [liveErrors, setLiveErrors] = useState<CompilerErrorDto[]>([]);
  const [result, setResult] = useState<ExecutionResultDto | null>(null);
  const [hasExplicitSolve, setHasExplicitSolve] = useState(false);
  const [activeDockTab, setActiveDockTab] = useState<'errors' | 'tests' | 'output' | 'input' | 'help'>('output');

  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof Monaco | null>(null);

  useEffect(() => {
    setCode(starterCode);
    setResult(null);
    setLiveErrors([]);
  }, [starterCode]);

  useEffect(() => {
    if (externalCode !== undefined && externalCode !== null) {
      setCode(externalCode);
    }
  }, [externalCode]);

  useEffect(() => {
    setCustomInput(defaultInput);
  }, [defaultInput]);

  const displayedErrors = liveDiagnostics && result === null ? liveErrors : (result?.errors || []);

  useEffect(() => {
    if (!editorRef.current || !monacoRef.current) return;
    const model = editorRef.current.getModel();
    if (!model) return;

    const markers: Monaco.editor.IMarkerData[] = displayedErrors.map((err) => ({
      severity: monacoRef.current!.MarkerSeverity.Error,
      code: err.code,
      message: `${err.code}: ${err.message}`,
      startLineNumber: Math.max(1, err.line),
      startColumn: Math.max(1, err.column),
      endLineNumber: Math.max(1, err.line),
      endColumn: Math.max(1, err.column + 8),
    }));

    monacoRef.current.editor.setModelMarkers(model, 'roslyn', markers);
  }, [displayedErrors]);

  useEffect(() => {
    if (!liveDiagnostics) return;
    const timer = window.setTimeout(async () => {
      if (!code.trim()) {
        setLiveErrors([]);
        return;
      }
      setCheckingLive(true);
      try {
        const execPayload = prepareExecutableCode(code, allowProgramMain);
        const { data } = await api.post<ExecutionResultDto>('/api/Compiler/run', {
          problemId: null,
          code: execPayload,
          customInput,
        });
        const filtered = (data.errors || []).filter((e) => !isMainOnlyDiagnostic(e, allowProgramMain, code));
        setLiveErrors(filtered);
      } catch {
        // Ignore transient typing errors during live check
      } finally {
        setCheckingLive(false);
      }
    }, 450);

    return () => window.clearTimeout(timer);
  }, [code, customInput, liveDiagnostics, allowProgramMain]);

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
  };

  const updateCodeValue = (val: string) => {
    setCode(val);
    setResult(null);
    onCodeChange?.(val);
  };

  const jumpToError = (line: number, column: number) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    editorRef.current.setPosition({ lineNumber: line, column });
    editorRef.current.revealLineInCenter(line);
  };

  const handleRun = async () => {
    setRunning(true);
    const explicitSolve = /\bSolve\s*\(/.test(code);
    setHasExplicitSolve(explicitSolve);
    try {
      const execPayload = prepareExecutableCode(code, allowProgramMain);
      const { data } = await api.post<ExecutionResultDto>('/api/Compiler/run', {
        problemId: problemId ?? null,
        code: execPayload,
        customInput,
      });

      const filteredErrors = (data.errors || []).filter((e) => !isMainOnlyDiagnostic(e, allowProgramMain, code));
      const noSolveErr =
        allowProgramMain &&
        !explicitSolve &&
        data.runtimeError &&
        /method 'Solve' was not found/i.test(data.runtimeError);

      const normalized: ExecutionResultDto = {
        ...data,
        errors: filteredErrors,
        compiled: data.compiled || Boolean(noSolveErr && filteredErrors.length === 0),
        runtimeError: noSolveErr ? null : data.runtimeError,
        returnValue: explicitSolve ? data.returnValue : null,
      };

      setResult(normalized);
      setLiveErrors(filteredErrors);
      setActiveDockTab(filteredErrors.length > 0 ? 'errors' : 'output');
    } catch (e: any) {
      setResult({
        compiled: false,
        errors: [],
        stdout: '',
        returnValue: null,
        executionMs: 0,
        runtimeError: e.response?.data?.message || 'Compiler request failed.',
      });
      setActiveDockTab('output');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!problemId) return;
    setSubmitting(true);
    setHasExplicitSolve(true);
    try {
      const { data } = await api.post<ExecutionResultDto>('/api/Compiler/submit', {
        problemId,
        code,
        customInput,
      });
      setResult(data);
      setLiveErrors(data.errors || []);
      setActiveDockTab(data.errors.length > 0 ? 'errors' : 'tests');
    } catch (e: any) {
      alert(e.response?.status === 401 ? 'Please sign in to submit test cases.' : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const errorCount = displayedErrors.length;

  return (
    <div className="flex flex-col h-full bg-[#fbf8f2] dark:bg-[#12100e]">
      <div className="h-11 bg-[#e7dfd1] dark:bg-[#191613] border-b border-stone-900/10 dark:border-white/10 flex items-center justify-between px-3 select-none">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full surface-card text-xs font-mono font-semibold">
            <i className="fa-brands fa-microsoft text-amber-700 dark:text-amber-300" aria-hidden="true" />
            <span>Program.cs</span>
          </span>
          {liveDiagnostics && (
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-stone-600 dark:text-stone-400">
              <i className="fa-solid fa-bolt text-amber-600 dark:text-amber-300" aria-hidden="true" />
              <span>{checkingLive ? 'Checking...' : 'Live'}</span>
            </span>
          )}
          {result && (
            <span
              className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full ${
                result.compiled
                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                  : 'bg-rose-500/15 text-rose-800 dark:text-rose-300'
              }`}
            >
              {result.compiled ? 'Build succeeded' : 'Build failed'} {'\u2022'} {result.executionMs} ms
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => updateCodeValue(starterCode)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs surface-card rounded-full hover:opacity-85 transition-opacity cursor-pointer"
          >
            <i className="fa-solid fa-rotate-left" aria-hidden="true" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleRun}
            disabled={running || submitting}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] disabled:opacity-50 rounded-full hover:opacity-90 transition-opacity cursor-pointer"
          >
            <i className="fa-solid fa-play" aria-hidden="true" />
            <span>{running ? 'Running...' : 'Run'}</span>
          </button>

          {problemId && (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={running || submitting}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-amber-700 text-white dark:bg-stone-200 dark:text-[#181512] disabled:opacity-50 rounded-full hover:opacity-90 transition-opacity cursor-pointer"
            >
              <i className="fa-solid fa-check" aria-hidden="true" />
              <span>{submitting ? 'Submitting...' : 'Submit'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          defaultLanguage="csharp"
          theme={isDark ? 'vs-dark' : 'vs'}
          value={code}
          onChange={(val) => updateCodeValue(val ?? '')}
          onMount={(editor, monaco) => { registerCSharpIntelliSense(monaco); (handleEditorMount as any)(editor, monaco); }}
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            padding: { top: 14 },
          }}
        />
      </div>

      <div className="h-56 bg-[#f2ece1] dark:bg-[#0e0c0a] border-t border-stone-900/10 dark:border-white/10 flex flex-col">
        <div className="h-9 bg-[#e7dfd1] dark:bg-[#191613] border-b border-stone-900/10 dark:border-white/10 px-3 flex items-center gap-1.5 text-xs select-none">
          <button
            type="button"
            onClick={() => setActiveDockTab('output')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full transition-colors cursor-pointer ${
              activeDockTab === 'output'
                ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                : 'text-stone-700 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white'
            }`}
          >
            <i className="fa-solid fa-terminal" aria-hidden="true" />
            <span>Output</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDockTab('errors')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full transition-colors cursor-pointer ${
              activeDockTab === 'errors'
                ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                : 'text-stone-700 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white'
            }`}
          >
            <i className="fa-solid fa-triangle-exclamation" aria-hidden="true" />
            <span>Errors ({errorCount})</span>
          </button>

          {problemId && (
            <button
              type="button"
              onClick={() => setActiveDockTab('tests')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full transition-colors cursor-pointer ${
                activeDockTab === 'tests'
                  ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                  : 'text-stone-700 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white'
              }`}
            >
              <i className="fa-solid fa-list-check" aria-hidden="true" />
              <span>Tests</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveDockTab('input')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full transition-colors cursor-pointer ${
              activeDockTab === 'input'
                ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                : 'text-stone-700 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white'
            }`}
          >
            <i className="fa-solid fa-keyboard" aria-hidden="true" />
            <span>Input</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDockTab('help')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full transition-colors cursor-pointer ${
              activeDockTab === 'help'
                ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                : 'text-stone-700 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white'
            }`}
          >
            <i className="fa-solid fa-circle-question" aria-hidden="true" />
            <span>Help</span>
          </button>
        </div>

        <div className="flex-1 overflow-auto p-3.5 font-mono text-xs">
          {activeDockTab === 'errors' && (
            <>
              {errorCount === 0 ? (
                <div className="text-stone-600 dark:text-stone-400">0 Errors</div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-stone-600 dark:text-stone-400 border-b border-stone-900/10 dark:border-white/10">
                      <th className="py-1 pr-3">Code</th>
                      <th className="py-1 pr-3">Message</th>
                      <th className="py-1 pr-3">Line</th>
                      <th className="py-1">Col</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedErrors.map((err, idx) => (
                      <tr
                        key={idx}
                        onClick={() => jumpToError(err.line, err.column)}
                        className="cursor-pointer hover:bg-stone-300/40 dark:hover:bg-white/[0.05] text-rose-700 dark:text-rose-300 border-b border-stone-900/5 dark:border-white/[0.04]"
                      >
                        <td className="py-1.5 pr-3 font-bold">{err.code}</td>
                        <td className="py-1.5 pr-3 text-stone-900 dark:text-stone-200">{err.message}</td>
                        <td className="py-1.5 pr-3">{err.line}</td>
                        <td className="py-1.5">{err.column}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          )}

          {activeDockTab === 'tests' && (
            <div className="space-y-2">
              {!result?.testResults ? (
                <div className="text-stone-600 dark:text-stone-400">Submit to run test cases.</div>
              ) : (
                result.testResults.map((tc, i) => (
                  <div
                    key={tc.testCaseId}
                    className={`p-2.5 rounded-xl border ${
                      tc.passed
                        ? 'bg-emerald-500/10 border-emerald-600/25 text-emerald-900 dark:text-emerald-200'
                        : 'bg-rose-500/10 border-rose-600/25 text-rose-900 dark:text-rose-200'
                    }`}
                  >
                    <div className="flex justify-between font-bold">
                      <span>Case #{i + 1}: {tc.passed ? 'PASSED' : 'FAILED'}</span>
                      <span>{tc.executionMs} ms</span>
                    </div>
                    <div className="mt-1">
                      Input: {tc.input} | Expected: {tc.expected} | Actual: {tc.actual ?? 'null'}
                    </div>
                    {tc.runtimeError && <div className="mt-1 text-rose-700 dark:text-rose-300">{tc.runtimeError}</div>}
                  </div>
                ))
              )}
            </div>
          )}

          {activeDockTab === 'output' && (
            <div className="space-y-2.5">
              {!result ? (
                <div className="text-stone-600 dark:text-stone-400">Press Run to execute.</div>
              ) : (
                <>
                  <div className="text-stone-600 dark:text-stone-400">
                    {result.compiled ? 'Build succeeded' : 'Build failed'} {'\u2022'} {result.executionMs} ms
                  </div>
                  {result.runtimeError && (
                    <div className="p-2.5 bg-rose-500/10 border border-rose-500/25 text-rose-800 dark:text-rose-200 rounded-xl">
                      {result.runtimeError}
                    </div>
                  )}
                  {result.stdout && (
                    <div>
                      <div className="text-stone-600 dark:text-stone-400 mb-1">Stdout:</div>
                      <pre className="surface-card p-2.5 rounded-xl whitespace-pre-wrap">{result.stdout}</pre>
                    </div>
                  )}
                  {hasExplicitSolve && result.returnValue !== null && result.returnValue !== '' && (
                    <div>
                      <div className="text-stone-600 dark:text-stone-400 mb-1">Return:</div>
                      <pre className="surface-card p-2.5 rounded-xl">{result.returnValue}</pre>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeDockTab === 'input' && (
            <div>
              <label className="block text-stone-600 dark:text-stone-400 mb-1.5">Custom Input:</label>
              <textarea
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                rows={4}
                className="w-full surface-card rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              />
            </div>
          )}

          {activeDockTab === 'help' && (
            <div className="space-y-2 text-stone-700 dark:text-stone-300 leading-relaxed">
              <div className="font-bold text-stone-950 dark:text-amber-300">Compiler Help</div>
              <div>Write standard C# classes, namespaces, and <span className="text-stone-950 dark:text-white font-semibold">Main(string[] args)</span> methods freely.</div>
              <div>Use <span className="text-stone-950 dark:text-white font-semibold">Console.WriteLine(...)</span> to print output to Stdout.</div>
              <div>Click any row in <span className="text-stone-950 dark:text-white font-semibold">Errors</span> to jump straight to that line and column.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};