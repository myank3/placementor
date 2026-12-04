$ErrorActionPreference = "Stop"
$root = if ([string]::IsNullOrWhiteSpace($PSScriptRoot)) { (Get-Location).Path } else { $PSScriptRoot }

if (-not (Test-Path (Join-Path $root "package.json"))) {
    throw "Run this inside E:\ReactProjects101\placementor-web."
}

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

function Write-CleanFile([string]$RelPath, [string]$Body) {
    $full = Join-Path $root $RelPath
    $dir = Split-Path $full -Parent
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    [System.IO.File]::WriteAllText($full, $Body.TrimStart("`r", "`n"), $utf8NoBom)
    Write-Host "Wrote: $RelPath" -ForegroundColor Cyan
}

Write-CleanFile "index.html" @'
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>C# DSA & Compiler Studio</title>
    <script>
      (function () {
        try {
          var saved = localStorage.getItem('pm_theme');
          if (saved === 'dark') {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        } catch (_) {}
      })();
    </script>
  </head>
  <body class="bg-[#f2ece1] text-[#181512] dark:bg-[#0c0a09] dark:text-stone-100 antialiased selection:bg-amber-400/30 dark:selection:bg-amber-500/30">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
'@

Write-CleanFile "src\index.css" @'
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *, .dark-mode, .dark-mode *));

@layer base {
  body {
    background-color: #f2ece1;
    color: #181512;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    overflow-x: hidden;
    transition: background-color 0.2s ease, color 0.2s ease;
  }

  .dark body,
  body.dark {
    background-color: #0c0a09;
    color: #f5f5f4;
  }

  code, pre, .font-mono {
    font-family: "JetBrains Mono", "Cascadia Code", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }
}

@keyframes gentleRise {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-gentle-rise {
  animation: gentleRise 0.3s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.surface-card {
  background-color: #fbf8f2;
  color: #181512;
  border: 1px solid rgba(24, 21, 18, 0.12);
  box-shadow: 0 12px 28px -22px rgba(24, 21, 18, 0.2);
}

.dark .surface-card {
  background-color: #161311;
  color: #f5f5f4;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 16px 40px -24px rgba(0, 0, 0, 0.75);
}

.surface-soft {
  background-color: #e7dfd1;
  color: #181512;
  border: 1px solid rgba(24, 21, 18, 0.1);
}

.dark .surface-soft {
  background-color: #1e1a17;
  color: #e7e5e4;
  border: 1px solid rgba(255, 255, 255, 0.09);
}

::-webkit-scrollbar { width: 7px; height: 7px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: rgba(120, 113, 108, 0.35); border-radius: 9999px; }
::-webkit-scrollbar-thumb:hover { background: rgba(120, 113, 108, 0.55); }
'@

Write-CleanFile "src\components\Navbar.tsx" @'
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, LifeBuoy, ShieldCheck, LogOut, Terminal, Lock, Layers, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const BrandMark: React.FC = () => (
  <svg
    width="34"
    height="34"
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Logo"
    className="shrink-0 transition-transform duration-200 hover:scale-105"
  >
    <rect x="1.5" y="1.5" width="33" height="33" rx="10" className="fill-[#181512] dark:fill-amber-400" />
    <path
      d="M11 13L17 18L11 23"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="stroke-[#f2ece1] dark:stroke-[#181512]"
    />
    <line
      x1="19.5"
      y1="23"
      x2="25.5"
      y2="23"
      strokeWidth="2.2"
      strokeLinecap="round"
      className="stroke-amber-400 dark:stroke-[#181512]"
    />
  </svg>
);

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { pathname } = useLocation();

  const navLink = (to: string, label: string, Icon: React.ElementType, locked = false) => {
    const active = pathname === to || (to !== '/' && pathname.startsWith(to));
    return (
      <Link
        to={to}
        className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors ${
          active
            ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
            : 'text-stone-700 hover:text-[#181512] hover:bg-stone-300/50 dark:text-stone-300 dark:hover:text-white dark:hover:bg-white/[0.06]'
        }`}
      >
        <Icon className="w-3.5 h-3.5" />
        <span>{label}</span>
        {locked && !user && <Lock className="w-3 h-3 opacity-70" />}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-40 h-14 bg-[#f2ece1]/95 dark:bg-[#0c0a09]/95 backdrop-blur-md border-b border-stone-900/10 dark:border-white/10 px-4 lg:px-8 flex items-center justify-between select-none">
      <div className="flex items-center gap-6">
        <Link to="/" className="flex items-center">
          <BrandMark />
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLink('/problems', 'Problems', Layers)}
          {navLink('/workspace', 'Compiler', Terminal)}
          {navLink('/roadmap', 'Roadmap', Compass, true)}
          {navLink('/ask-help', 'Help', LifeBuoy, true)}
          {user?.role === 'Admin' && navLink('/admin', 'Admin', ShieldCheck)}
        </nav>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle Theme"
          title={isDark ? 'Cream Theme' : 'Dark Theme'}
          className="h-8 w-8 rounded-full surface-soft flex items-center justify-center text-stone-800 dark:text-amber-300 hover:scale-105 transition-transform cursor-pointer"
        >
          {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>

        {user ? (
          <>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full surface-soft text-xs font-mono">
              <span className={`h-2 w-2 rounded-full ${user.role === 'Admin' ? 'bg-amber-500' : 'bg-stone-500'}`} />
              <span>{user.name}</span>
              <span>{'\u2022'}</span>
              <span className="font-semibold">{user.role}</span>
            </span>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full surface-soft hover:bg-rose-500/15 hover:text-rose-700 dark:hover:text-rose-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="text-xs px-3.5 py-1.5 rounded-full text-stone-700 dark:text-stone-300 hover:bg-stone-300/50 dark:hover:bg-white/[0.06] transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="text-xs px-4 py-1.5 rounded-full bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] font-semibold hover:opacity-90 transition-opacity"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
'@

Write-CleanFile "src\components\VsCompilerPane.tsx" @'
import React, { useEffect, useRef, useState } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import type * as Monaco from 'monaco-editor';
import { Play, CheckCircle2, RotateCcw, AlertCircle, Terminal, CheckSquare } from 'lucide-react';
import { api } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import type { ExecutionResultDto } from '../types/api';

interface Props {
  problemId?: number;
  starterCode: string;
  defaultInput?: string;
  externalCode?: string | null;
  onCodeChange?: (code: string) => void;
}

export const VsCompilerPane: React.FC<Props> = ({
  problemId,
  starterCode,
  defaultInput = '',
  externalCode,
  onCodeChange,
}) => {
  const { isDark } = useTheme();
  const [code, setCode] = useState(starterCode);
  const [customInput, setCustomInput] = useState(defaultInput);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ExecutionResultDto | null>(null);
  const [activeDockTab, setActiveDockTab] = useState<'errors' | 'tests' | 'output' | 'input'>('errors');

  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof Monaco | null>(null);

  useEffect(() => {
    setCode(starterCode);
    setResult(null);
  }, [starterCode]);

  useEffect(() => {
    if (externalCode !== undefined && externalCode !== null) {
      setCode(externalCode);
    }
  }, [externalCode]);

  useEffect(() => {
    setCustomInput(defaultInput);
  }, [defaultInput]);

  useEffect(() => {
    if (!editorRef.current || !monacoRef.current) return;
    const model = editorRef.current.getModel();
    if (!model) return;

    const markers: Monaco.editor.IMarkerData[] = (result?.errors || []).map((err) => ({
      severity: monacoRef.current!.MarkerSeverity.Error,
      code: err.code,
      message: `${err.code}: ${err.message}`,
      startLineNumber: Math.max(1, err.line),
      startColumn: Math.max(1, err.column),
      endLineNumber: Math.max(1, err.line),
      endColumn: Math.max(1, err.column + 8),
    }));

    monacoRef.current.editor.setModelMarkers(model, 'roslyn', markers);
  }, [result]);

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
  };

  const updateCodeValue = (val: string) => {
    setCode(val);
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
    try {
      const { data } = await api.post<ExecutionResultDto>('/api/Compiler/run', {
        problemId: problemId ?? null,
        code,
        customInput,
      });
      setResult(data);
      setActiveDockTab(data.errors.length > 0 ? 'errors' : 'output');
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
    try {
      const { data } = await api.post<ExecutionResultDto>('/api/Compiler/submit', {
        problemId,
        code,
        customInput,
      });
      setResult(data);
      setActiveDockTab(data.errors.length > 0 ? 'errors' : 'tests');
    } catch (e: any) {
      alert(e.response?.status === 401 ? 'Please sign in to submit test cases.' : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const errorCount = result?.errors.length || 0;

  return (
    <div className="flex flex-col h-full bg-[#fbf8f2] dark:bg-[#12100e]">
      <div className="h-11 bg-[#e7dfd1] dark:bg-[#191613] border-b border-stone-900/10 dark:border-white/10 flex items-center justify-between px-3 select-none">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full surface-card text-xs font-mono font-medium">
            Solution.cs
          </span>
          {result && (
            <span className="text-[11px] font-mono text-stone-600 dark:text-stone-400">
              {result.executionMs} ms
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => updateCodeValue(starterCode)}
            title="Reset Code"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs surface-card rounded-full hover:opacity-85 transition-opacity cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            onClick={handleRun}
            disabled={running || submitting}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] disabled:opacity-50 rounded-full hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{running ? 'Compiling...' : 'Run Code'}</span>
          </button>

          {problemId && (
            <button
              onClick={handleSubmit}
              disabled={running || submitting}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-amber-700 text-white dark:bg-stone-200 dark:text-[#181512] disabled:opacity-50 rounded-full hover:opacity-90 transition-opacity cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{submitting ? 'Testing...' : 'Submit'}</span>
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
          onMount={handleEditorMount}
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

      <div className="h-52 bg-[#f2ece1] dark:bg-[#0e0c0a] border-t border-stone-900/10 dark:border-white/10 flex flex-col">
        <div className="h-9 bg-[#e7dfd1] dark:bg-[#191613] border-b border-stone-900/10 dark:border-white/10 px-3 flex items-center gap-1.5 text-xs select-none">
          <button
            onClick={() => setActiveDockTab('errors')}
            className={`px-3 py-1 flex items-center gap-1.5 rounded-full transition-colors cursor-pointer ${
              activeDockTab === 'errors'
                ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                : 'text-stone-700 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Diagnostics ({errorCount})</span>
          </button>

          {problemId && (
            <button
              onClick={() => setActiveDockTab('tests')}
              className={`px-3 py-1 flex items-center gap-1.5 rounded-full transition-colors cursor-pointer ${
                activeDockTab === 'tests'
                  ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                  : 'text-stone-700 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>Test Cases</span>
            </button>
          )}

          <button
            onClick={() => setActiveDockTab('output')}
            className={`px-3 py-1 flex items-center gap-1.5 rounded-full transition-colors cursor-pointer ${
              activeDockTab === 'output'
                ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                : 'text-stone-700 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Output</span>
          </button>

          <button
            onClick={() => setActiveDockTab('input')}
            className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
              activeDockTab === 'input'
                ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                : 'text-stone-700 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white'
            }`}
          >
            Input
          </button>
        </div>

        <div className="flex-1 overflow-auto p-3.5 font-mono text-xs">
          {activeDockTab === 'errors' && (
            <>
              {errorCount === 0 ? (
                <div className="text-stone-600 dark:text-stone-400">0 Compiler Errors</div>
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
                    {result!.errors.map((err, idx) => (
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
                <div className="text-stone-600 dark:text-stone-400">Submit your code to run test cases.</div>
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
                <div className="text-stone-600 dark:text-stone-400">Press Run Code to compile and execute.</div>
              ) : (
                <>
                  <div className="text-stone-600 dark:text-stone-400">
                    Build {result.compiled ? 'succeeded' : 'failed'} {'\u2022'} {result.executionMs} ms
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
                  {result.returnValue !== null && (
                    <div>
                      <div className="text-stone-600 dark:text-stone-400 mb-1">Return Value:</div>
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
        </div>
      </div>
    </div>
  );
};
'@

Write-CleanFile "src\pages\HomePage.tsx" @'
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Terminal, Layers, Compass } from 'lucide-react';
import { api } from '../api/client';
import type { ProblemDetailDto } from '../types/api';

const HERO_MEDIA =
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1400&q=80';
const CARD_ONE_PHOTO =
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1000&q=80';
const CARD_TWO_PHOTO =
  'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=1000&q=80';
const CARD_THREE_PHOTO =
  'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=1000&q=80';

export const HomePage: React.FC = () => {
  const [today, setToday] = useState<ProblemDetailDto | null>(null);

  useEffect(() => {
    api.get<ProblemDetailDto>('/api/Problems/today').then((r) => setToday(r.data)).catch(() => {});
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10 animate-gentle-rise">
      <section className="grid lg:grid-cols-12 gap-7 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs font-mono uppercase tracking-widest text-amber-800 dark:text-amber-300">
            C# {'\u2022'} DSA {'\u2022'} Roslyn
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.12] text-[#181512] dark:text-stone-100">
            Write, compile, and test C# code.
          </h1>
          <p className="text-sm text-stone-700 dark:text-stone-300 max-w-md">
            Daily problems, theory guides, and instant compiler feedback.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/problems"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Problems</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <Link
              to="/workspace"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full surface-card text-xs font-medium hover:opacity-85 transition-opacity"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Compiler</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 surface-card rounded-3xl overflow-hidden">
          <div className="relative aspect-[16/10] w-full bg-stone-900">
            <video
              className="w-full h-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              poster={HERO_MEDIA}
            >
              <source src="/hero-reel.mp4" type="video/mp4" />
            </video>
            <img
              src={HERO_MEDIA}
              alt="C# programming editor"
              className="w-full h-full object-cover -z-10"
            />
          </div>

          <div className="px-5 py-4 flex items-center justify-between gap-3 border-t border-stone-900/10 dark:border-white/10">
            <div className="min-w-0">
              <div className="text-[11px] font-mono uppercase text-stone-500 dark:text-stone-400">
                Today
              </div>
              <div className="text-sm font-semibold truncate">
                {today ? today.title : 'C# Sandbox'}
              </div>
            </div>
            <Link
              to={today ? `/workspace/${today.slug}` : '/workspace'}
              className="px-4 py-1.5 rounded-full surface-soft text-xs font-semibold hover:opacity-85 transition-opacity shrink-0"
            >
              Open
            </Link>
          </div>
        </div>
      </section>

      <section className="grid sm:grid-cols-3 gap-5">
        <Link to="/problems" className="group surface-card rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5">
          <img src={CARD_ONE_PHOTO} alt="Laptop code workspace" className="w-full h-36 object-cover" />
          <div className="p-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">Problem Bank</div>
              <div className="text-xs text-stone-600 dark:text-stone-400">Filter by topic or level</div>
            </div>
            <Layers className="w-4 h-4 text-stone-500 group-hover:text-amber-700 dark:group-hover:text-amber-300" />
          </div>
        </Link>

        <Link to="/workspace" className="group surface-card rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5">
          <img src={CARD_TWO_PHOTO} alt="Software code screen" className="w-full h-36 object-cover" />
          <div className="p-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">Compiler Studio</div>
              <div className="text-xs text-stone-600 dark:text-stone-400">Run C# and inspect errors</div>
            </div>
            <Terminal className="w-4 h-4 text-stone-500 group-hover:text-amber-700 dark:group-hover:text-amber-300" />
          </div>
        </Link>

        <Link to="/roadmap" className="group surface-card rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5">
          <img src={CARD_THREE_PHOTO} alt="Developer desk code" className="w-full h-36 object-cover" />
          <div className="p-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">Roadmap & Theory</div>
              <div className="text-xs text-stone-600 dark:text-stone-400">Structured DSA modules</div>
            </div>
            <Compass className="w-4 h-4 text-stone-500 group-hover:text-amber-700 dark:group-hover:text-amber-300" />
          </div>
        </Link>
      </section>
    </div>
  );
};
'@

Write-CleanFile "src\pages\ProblemsPage.tsx" @'
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowUpRight, Layers, Terminal } from 'lucide-react';
import { api } from '../api/client';
import type { ProblemDetailDto, ProblemSummaryDto } from '../types/api';

export const ProblemsPage: React.FC = () => {
  const [problems, setProblems] = useState<ProblemSummaryDto[]>([]);
  const [today, setToday] = useState<ProblemDetailDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All');
  const [selectedTopic, setSelectedTopic] = useState<string>('All');

  useEffect(() => {
    Promise.all([
      api.get<ProblemSummaryDto[]>('/api/Problems').then((r) => setProblems(r.data)).catch(() => setProblems([])),
      api.get<ProblemDetailDto>('/api/Problems/today').then((r) => setToday(r.data)).catch(() => setToday(null)),
    ]).finally(() => setLoading(false));
  }, []);

  const topics = useMemo(() => {
    const set = new Set<string>();
    problems.forEach((p) => {
      if (p.topicTag?.trim()) set.add(p.topicTag.trim());
    });
    return ['All', ...Array.from(set)];
  }, [problems]);

  const filtered = useMemo(() => {
    return problems.filter((p) => {
      const matchesDiff = difficulty === 'All' || p.difficulty.toLowerCase() === difficulty.toLowerCase();
      const matchesTopic = selectedTopic === 'All' || p.topicTag.toLowerCase() === selectedTopic.toLowerCase();
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.topicTag.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q);
      return matchesDiff && matchesTopic && matchesQuery;
    });
  }, [problems, difficulty, selectedTopic, query]);

  const badgeClass = (diff: string) => {
    switch (diff.toLowerCase()) {
      case 'easy':
        return 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border-emerald-600/25';
      case 'hard':
        return 'bg-rose-500/15 text-rose-800 dark:text-rose-200 border-rose-600/25';
      default:
        return 'bg-amber-500/15 text-amber-900 dark:text-amber-200 border-amber-600/25';
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="surface-card px-5 py-3.5 rounded-2xl text-xs font-mono">Loading problems...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-7 animate-gentle-rise">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full surface-soft text-xs font-mono mb-2">
            <Layers className="w-3.5 h-3.5" />
            <span>{problems.length} Problems</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Problems</h1>
        </div>

        <Link
          to="/workspace"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full surface-card text-xs font-semibold hover:opacity-85 w-fit"
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Compiler</span>
        </Link>
      </div>

      {today && (
        <div className="surface-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono uppercase text-amber-800 dark:text-amber-300">
              Today {'\u2022'} {today.publishDate}
            </div>
            <h2 className="text-lg font-bold mt-0.5">{today.title}</h2>
            <p className="text-xs font-mono text-stone-600 dark:text-stone-400">
              {today.topicTag} {'\u2022'} {today.difficulty}
            </p>
          </div>
          <Link
            to={`/workspace/${today.slug}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-semibold hover:opacity-90 shrink-0"
          >
            <span>Solve</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      <div className="surface-soft rounded-2xl p-3.5 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title or topic..."
            className="w-full surface-card rounded-xl pl-10 pr-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/50"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Easy', 'Medium', 'Hard'] as const).map((lvl) => (
            <button
              key={lvl}
              onClick={() => setDifficulty(lvl)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                difficulty === lvl
                  ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                  : 'surface-card text-stone-700 dark:text-stone-300 hover:opacity-85'
              }`}
            >
              {lvl}
            </button>
          ))}

          <select
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
            className="surface-card rounded-full px-3.5 py-1.5 text-xs focus:outline-none cursor-pointer"
          >
            {topics.map((t) => (
              <option key={t} value={t}>
                {t === 'All' ? 'All Topics' : t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card rounded-2xl p-8 text-center text-xs text-stone-600 dark:text-stone-400">
          No matching problems.
        </div>
      ) : (
        <div className="surface-card rounded-2xl divide-y divide-stone-900/10 dark:divide-white/10 overflow-hidden">
          {filtered.map((p, idx) => (
            <Link
              key={p.id}
              to={`/workspace/${p.slug}`}
              className="group flex items-center justify-between gap-4 p-4 sm:px-6 hover:bg-stone-200/40 dark:hover:bg-white/[0.04] transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                <span className="text-xs font-mono text-stone-500 w-6 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold group-hover:underline truncate">{p.title}</div>
                  <div className="text-xs font-mono text-stone-600 dark:text-stone-400 truncate">
                    {p.topicTag} {'\u2022'} {p.publishDate}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className={`text-xs font-mono px-3 py-1 rounded-full border ${badgeClass(p.difficulty)}`}>
                  {p.difficulty}
                </span>
                <ArrowUpRight className="w-4 h-4 text-stone-500" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
'@

Write-CleanFile "src\pages\RoadmapPage.tsx" @'
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, BookOpen, PlayCircle } from 'lucide-react';
import { api } from '../api/client';
import type { RoadmapNodeDto } from '../types/api';

export const RoadmapPage: React.FC = () => {
  const [nodes, setNodes] = useState<RoadmapNodeDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<RoadmapNodeDto[]>('/api/Roadmap')
      .then((res) => setNodes(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="surface-card px-5 py-3.5 rounded-2xl text-xs font-mono">Loading roadmap...</div>
      </div>
    );
  }

  const grouped = nodes.reduce<Record<number, { title: string; items: RoadmapNodeDto[] }>>((acc, n) => {
    if (!acc[n.phaseNumber]) acc[n.phaseNumber] = { title: n.phaseTitle, items: [] };
    acc[n.phaseNumber].items.push(n);
    return acc;
  }, {});

  const completedTheory = nodes.filter((n) => n.isTheoryRead).length;
  const pct = nodes.length > 0 ? Math.round((completedTheory / nodes.length) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-gentle-rise">
      <div className="surface-card rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold">Roadmap & Theory</h1>
          <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
            Complete theory modules to unlock topics.
          </p>
        </div>
        <div className="w-full sm:w-60 space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span>Progress</span>
            <span className="font-semibold">{pct}%</span>
          </div>
          <div className="h-2.5 surface-soft rounded-full overflow-hidden">
            <div
              className="h-full bg-[#181512] dark:bg-amber-400 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {Object.keys(grouped).length === 0 ? (
        <div className="surface-card p-6 rounded-2xl text-xs text-stone-600 dark:text-stone-400">
          No roadmap nodes yet.
        </div>
      ) : (
        Object.entries(grouped).map(([phaseNum, group]) => (
          <div key={phaseNum} className="space-y-3">
            <h2 className="text-xs font-bold font-mono uppercase tracking-wider text-amber-800 dark:text-amber-300">
              Phase {phaseNum} {'\u2022'} {group.title}
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {group.items.map((node) => (
                <div
                  key={node.id}
                  className={`p-5 rounded-2xl space-y-3 ${
                    node.isUnlocked ? 'surface-card' : 'surface-soft opacity-65'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-base">{node.title}</h3>
                    {node.isTheoryRead ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    ) : !node.isUnlocked ? (
                      <Lock className="w-4 h-4 text-stone-500 shrink-0" />
                    ) : (
                      <PlayCircle className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">{node.summary}</p>
                  <div className="flex items-center justify-between pt-3 border-t border-stone-900/10 dark:border-white/10 text-xs">
                    <span className="font-mono text-stone-600 dark:text-stone-400">
                      Solved: {node.solvedCount}/{node.totalProblems}
                    </span>
                    {node.isUnlocked && node.theorySlug ? (
                      <Link
                        to={`/theory/${node.theorySlug}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] rounded-full font-semibold"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{node.isTheoryRead ? 'Review' : 'Start'}</span>
                      </Link>
                    ) : (
                      <span className="text-stone-500 font-mono">Locked</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
};
'@

Write-CleanFile "src\pages\TheoryPage.tsx" @'
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock } from 'lucide-react';
import { api } from '../api/client';
import type { TheoryArticleDto } from '../types/api';
import { VsCompilerPane } from '../components/VsCompilerPane';

export const TheoryPage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState<TheoryArticleDto | null>(null);
  const [marking, setMarking] = useState(false);

  useEffect(() => {
    if (!slug) return;
    api.get<TheoryArticleDto>(`/api/Roadmap/theory/${slug}`).then((res) => setArticle(res.data));
  }, [slug]);

  const handleComplete = async () => {
    if (!article) return;
    setMarking(true);
    try {
      await api.post(`/api/Roadmap/theory/${article.roadmapNodeId}/complete`);
      navigate('/roadmap');
    } finally {
      setMarking(false);
    }
  };

  if (!article) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="surface-card px-5 py-3.5 rounded-2xl text-xs font-mono">Loading theory...</div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-3.5rem)] grid grid-cols-1 lg:grid-cols-2 overflow-hidden animate-gentle-rise">
      <div className="flex flex-col border-r border-stone-900/10 dark:border-white/10 overflow-y-auto p-6 space-y-5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono px-3 py-1 rounded-full surface-soft">
            <Clock className="w-3.5 h-3.5" />
            <span>{article.estimatedMinutes} min</span>
          </span>

          <button
            onClick={handleComplete}
            disabled={marking}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-semibold rounded-full cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{marking ? 'Saving...' : 'Complete'}</span>
          </button>
        </div>

        <h1 className="text-2xl font-bold">{article.title}</h1>
        <div className="surface-card rounded-2xl p-5 text-sm whitespace-pre-wrap leading-relaxed">
          {article.contentMarkdown}
        </div>
      </div>

      <VsCompilerPane starterCode={article.runnableStarterCode} />
    </div>
  );
};
'@

Write-CleanFile "src\pages\WorkspacePage.tsx" @'
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { BookOpen, CheckCircle, Copy } from 'lucide-react';
import { api } from '../api/client';
import type { ProblemDetailDto } from '../types/api';
import { VsCompilerPane } from '../components/VsCompilerPane';

const DEFAULT_STARTER = `using System;

public class Solution
{
    public string Solve(string input)
    {
        Console.WriteLine("Input: " + input);
        return input;
    }
}`;

export const WorkspacePage: React.FC = () => {
  const { slug } = useParams();
  const [problem, setProblem] = useState<ProblemDetailDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [leftTab, setLeftTab] = useState<'problem' | 'solution'>('problem');
  const [loadedCode, setLoadedCode] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const url = slug ? `/api/Problems/${slug}` : '/api/Problems/today';
    api
      .get<ProblemDetailDto>(url)
      .then((res) => setProblem(res.data))
      .catch(() => setProblem(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="surface-card px-5 py-3.5 rounded-2xl text-xs font-mono">Loading studio...</div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-3.5rem)] grid grid-cols-1 lg:grid-cols-2 overflow-hidden animate-gentle-rise">
      <div className="flex flex-col border-r border-stone-900/10 dark:border-white/10 overflow-hidden">
        <div className="h-11 bg-[#e7dfd1] dark:bg-[#191613] border-b border-stone-900/10 dark:border-white/10 px-3 flex items-center gap-2 select-none">
          <button
            onClick={() => setLeftTab('problem')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-full flex items-center gap-1.5 transition-colors cursor-pointer ${
              leftTab === 'problem'
                ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                : 'text-stone-700 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Problem</span>
          </button>

          {problem && (
            <button
              onClick={() => setLeftTab('solution')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-full flex items-center gap-1.5 transition-colors cursor-pointer ${
                leftTab === 'solution'
                  ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                  : 'text-stone-700 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white'
              }`}
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Solution</span>
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {!problem ? (
            <div className="surface-card rounded-2xl p-6 space-y-2">
              <h2 className="text-lg font-bold">C# Compiler Sandbox</h2>
              <p className="text-xs text-stone-600 dark:text-stone-400">
                Write and run C# code directly in the editor.
              </p>
            </div>
          ) : leftTab === 'problem' ? (
            <>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="px-2.5 py-0.5 rounded-full surface-soft font-semibold">
                    {problem.difficulty}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full surface-soft">{problem.topicTag}</span>
                  <span className="text-stone-500">{problem.publishDate}</span>
                </div>
                <h1 className="text-2xl font-bold">{problem.title}</h1>
              </div>

              <div className="surface-card rounded-2xl p-5 text-sm whitespace-pre-wrap leading-relaxed">
                {problem.descriptionMarkdown}
              </div>

              {problem.visibleTestCases.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">Examples</h3>
                  {problem.visibleTestCases.map((tc, idx) => (
                    <div key={idx} className="surface-card rounded-xl p-3.5 font-mono text-xs space-y-1">
                      <div>Input: {tc.inputArgs}</div>
                      <div>Output: {tc.expectedOutput}</div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Official Solution</h2>
                <button
                  onClick={() => setLoadedCode(problem.officialSolutionCode)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs surface-card rounded-full hover:opacity-85 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Load Code</span>
                </button>
              </div>

              <pre className="surface-card rounded-2xl p-4 font-mono text-xs overflow-x-auto leading-relaxed">
                {problem.officialSolutionCode}
              </pre>

              <div className="grid grid-cols-2 gap-3">
                <div className="surface-card p-4 rounded-2xl">
                  <div className="text-[11px] text-stone-500">Time</div>
                  <div className="text-sm font-mono font-bold mt-0.5">{problem.timeComplexity}</div>
                </div>
                <div className="surface-card p-4 rounded-2xl">
                  <div className="text-[11px] text-stone-500">Space</div>
                  <div className="text-sm font-mono font-bold mt-0.5">{problem.spaceComplexity}</div>
                </div>
              </div>

              <div className="surface-card rounded-2xl p-5 text-sm whitespace-pre-wrap leading-relaxed">
                {problem.detailedExplanationMarkdown}
              </div>
            </div>
          )}
        </div>
      </div>

      <VsCompilerPane
        problemId={problem?.id}
        starterCode={problem?.starterCode || DEFAULT_STARTER}
        defaultInput={problem?.visibleTestCases[0]?.inputArgs || ''}
        externalCode={loadedCode}
      />
    </div>
  );
};
'@

Write-CleanFile "src\pages\AskHelpPage.tsx" @'
import React, { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { api } from '../api/client';
import type { HelpTicketDto } from '../types/api';

const inputCls =
  'w-full surface-soft rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/50';

export const AskHelpPage: React.FC = () => {
  const [tickets, setTickets] = useState<HelpTicketDto[]>([]);
  const [topic, setTopic] = useState('Arrays & Hashing');
  const [questionTitle, setQuestionTitle] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [userCodeSnippet, setUserCodeSnippet] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTickets = () => {
    api.get<HelpTicketDto[]>('/api/Help/my-tickets').then((r) => setTickets(r.data)).catch(() => {});
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/api/Help', {
        topic,
        questionTitle: questionTitle.trim() || 'C# Question',
        problemDescription: problemDescription.trim() || 'Need help with this snippet.',
        userCodeSnippet: userCodeSnippet.trim() || null,
      });
      setQuestionTitle('');
      setProblemDescription('');
      setUserCodeSnippet('');
      loadTickets();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid lg:grid-cols-2 gap-7 animate-gentle-rise">
      <form onSubmit={handleSubmit} className="surface-card rounded-3xl p-6 space-y-4 h-fit">
        <h1 className="text-xl font-bold">Ask Help</h1>

        <div>
          <label className="block text-xs font-medium mb-1">Topic</label>
          <input value={topic} onChange={(e) => setTopic(e.target.value)} required className={inputCls} />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Title</label>
          <input value={questionTitle} onChange={(e) => setQuestionTitle(e.target.value)} required className={inputCls} />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Details</label>
          <textarea value={problemDescription} onChange={(e) => setProblemDescription(e.target.value)} required rows={3} className={inputCls} />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">C# Snippet (Optional)</label>
          <textarea value={userCodeSnippet} onChange={(e) => setUserCodeSnippet(e.target.value)} rows={4} className={`${inputCls} font-mono`} />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-semibold rounded-full flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{submitting ? 'Sending...' : 'Submit'}</span>
        </button>
      </form>

      <div className="space-y-4">
        <h2 className="text-lg font-bold">Tickets ({tickets.length})</h2>
        {tickets.length === 0 ? (
          <div className="surface-card p-6 rounded-2xl text-xs text-stone-600 dark:text-stone-400">
            No tickets yet.
          </div>
        ) : (
          tickets.map((t) => (
            <div key={t.id} className="surface-card rounded-2xl p-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span>{t.topic}</span>
                <span className="px-2.5 py-0.5 rounded-full surface-soft">{t.status}</span>
              </div>
              <h3 className="font-bold text-sm">{t.questionTitle}</h3>
              <p className="text-xs text-stone-600 dark:text-stone-300 whitespace-pre-wrap">{t.problemDescription}</p>
              {t.userCodeSnippet && (
                <pre className="surface-soft p-3 rounded-xl font-mono text-xs overflow-x-auto">{t.userCodeSnippet}</pre>
              )}
              {t.adminReply && (
                <div className="surface-soft border-l-2 border-amber-500 p-3 rounded-xl text-xs space-y-1">
                  <div className="font-bold">Reply:</div>
                  <div className="whitespace-pre-wrap">{t.adminReply}</div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
'@

Write-CleanFile "src\pages\AdminStudioPage.tsx" @'
import React, { useEffect, useState } from 'react';
import { Plus, Send, Wand2 } from 'lucide-react';
import { api } from '../api/client';
import { VsCompilerPane } from '../components/VsCompilerPane';
import type { HelpTicketDto, TestCaseDto } from '../types/api';

const DEFAULT_CS_BOILERPLATE = `using System;

public class Solution
{
    public string Solve(string input)
    {
        return input;
    }
}`;

const SAMPLE_CS_SOLUTION = `using System;

public class Solution
{
    public string Solve(string input)
    {
        if (string.IsNullOrEmpty(input)) return "";
        char[] arr = input.ToCharArray();
        Array.Reverse(arr);
        return new string(arr);
    }
}`;

const fieldCls =
  'w-full surface-soft rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/50';

export const AdminStudioPage: React.FC = () => {
  const [tab, setTab] = useState<'problem' | 'roadmap' | 'tickets'>('problem');

  const [publishDate, setPublishDate] = useState(new Date().toISOString().slice(0, 10));
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [topicTag, setTopicTag] = useState('Arrays & Hashing');
  const [descriptionMarkdown, setDescriptionMarkdown] = useState('');
  const [starterCode, setStarterCode] = useState(DEFAULT_CS_BOILERPLATE);
  const [officialSolutionCode, setOfficialSolutionCode] = useState(SAMPLE_CS_SOLUTION);
  const [detailedExplanationMarkdown, setDetailedExplanationMarkdown] = useState('');
  const [timeComplexity, setTimeComplexity] = useState('O(n)');
  const [spaceComplexity, setSpaceComplexity] = useState('O(n)');
  const [testCases, setTestCases] = useState<TestCaseDto[]>([
    { inputArgs: 'hello', expectedOutput: 'olleh', isHidden: false },
  ]);

  const [phaseNumber, setPhaseNumber] = useState(1);
  const [phaseTitle, setPhaseTitle] = useState('C# Foundations');
  const [nodeTitle, setNodeTitle] = useState('');
  const [orderIndex, setOrderIndex] = useState(1);
  const [summary, setSummary] = useState('');
  const [theoryTitle, setTheoryTitle] = useState('');
  const [contentMarkdown, setContentMarkdown] = useState('');
  const [runnableStarterCode, setRunnableStarterCode] = useState(SAMPLE_CS_SOLUTION);

  const [tickets, setTickets] = useState<HelpTicketDto[]>([]);
  const [replies, setReplies] = useState<Record<number, string>>({});
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (tab === 'tickets') {
      api.get<HelpTicketDto[]>('/api/Help/all').then((r) => setTickets(r.data)).catch(() => {});
    }
  }, [tab]);

  const fillQuickPreset = () => {
    const cleanTitle = title.trim() || 'Reverse String';
    setTitle(cleanTitle);
    if (!descriptionMarkdown.trim()) {
      setDescriptionMarkdown(`Given input string, return ${cleanTitle.toLowerCase()} result.`);
    }
    if (!detailedExplanationMarkdown.trim()) {
      setDetailedExplanationMarkdown('Single-pass linear solution in C#. Time O(n), Space O(n).');
    }
    setStatusMsg('Filled quick defaults.');
  };

  const addTestCaseRow = () =>
    setTestCases((prev) => [...prev, { inputArgs: '', expectedOutput: '', isHidden: false }]);

  const updateTestCase = (idx: number, field: keyof TestCaseDto, value: string | boolean) =>
    setTestCases((prev) => prev.map((tc, i) => (i === idx ? { ...tc, [field]: value } : tc)));

  const publishProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const finalTitle = title.trim() || `C# Challenge ${publishDate}`;
    await api.post('/api/Problems', {
      publishDate,
      title: finalTitle,
      difficulty,
      topicTag: topicTag.trim() || 'General',
      descriptionMarkdown: descriptionMarkdown.trim() || `Solve ${finalTitle} in C#.`,
      starterCode,
      officialSolutionCode,
      detailedExplanationMarkdown: detailedExplanationMarkdown.trim() || 'Optimal C# solution.',
      timeComplexity,
      spaceComplexity,
      roadmapNodeId: null,
      testCases,
    });
    setStatusMsg(`Published: ${finalTitle}`);
    setTitle('');
    setDescriptionMarkdown('');
    setDetailedExplanationMarkdown('');
  };

  const publishRoadmapNode = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const finalNode = nodeTitle.trim() || `Topic ${orderIndex}`;
    await api.post('/api/Roadmap/admin/nodes', {
      phaseNumber,
      phaseTitle: phaseTitle.trim() || 'C# DSA',
      title: finalNode,
      orderIndex,
      prerequisiteNodeId: null,
      summary: summary.trim() || `${finalNode} concepts and C# practice.`,
      theoryTitle: theoryTitle.trim() || `${finalNode} Guide`,
      contentMarkdown: contentMarkdown.trim() || `Core notes for ${finalNode}.`,
      runnableStarterCode,
      estimatedMinutes: 8,
    });
    setStatusMsg(`Saved node: ${finalNode}`);
    setNodeTitle('');
    setSummary('');
    setTheoryTitle('');
    setContentMarkdown('');
  };

  const replyTicket = async (id: number) => {
    const adminReply = replies[id];
    if (!adminReply?.trim()) return;
    await api.put(`/api/Help/${id}/reply`, { adminReply });
    const { data } = await api.get<HelpTicketDto[]>('/api/Help/all');
    setTickets(data);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-gentle-rise">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-900/10 dark:border-white/10 pb-4">
        <h1 className="text-2xl font-bold">Admin Studio</h1>
        <div className="flex flex-wrap gap-2 text-xs">
          {(['problem', 'roadmap', 'tickets'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                tab === t
                  ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                  : 'surface-card hover:opacity-85'
              }`}
            >
              {t === 'problem' ? 'Problem + Compiler' : t === 'roadmap' ? 'Roadmap' : 'Help Tickets'}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && (
        <div className="surface-card rounded-2xl px-4 py-3 text-xs font-mono border-l-4 border-amber-500">
          {statusMsg}
        </div>
      )}

      {tab === 'problem' && (
        <div className="grid xl:grid-cols-12 gap-6 items-start">
          <form onSubmit={publishProblem} className="xl:col-span-6 surface-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold">Create Problem</h2>
              <button
                type="button"
                onClick={fillQuickPreset}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full surface-soft text-xs font-medium hover:opacity-85 cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>Auto-Fill Text</span>
              </button>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Date</label>
                <input type="date" value={publishDate} onChange={(e) => setPublishDate(e.target.value)} className={fieldCls} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Difficulty</label>
                <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className={fieldCls}>
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Topic</label>
                <input value={topicTag} onChange={(e) => setTopicTag(e.target.value)} className={fieldCls} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Optional (defaults to challenge title)"
                className={fieldCls}
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Statement (Optional)</label>
              <textarea
                value={descriptionMarkdown}
                onChange={(e) => setDescriptionMarkdown(e.target.value)}
                rows={2}
                placeholder="Optional"
                className={fieldCls}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Starter C#</label>
                <textarea value={starterCode} onChange={(e) => setStarterCode(e.target.value)} rows={6} className={`${fieldCls} font-mono`} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Solution C#</label>
                <textarea value={officialSolutionCode} onChange={(e) => setOfficialSolutionCode(e.target.value)} rows={6} className={`${fieldCls} font-mono`} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Time</label>
                <input value={timeComplexity} onChange={(e) => setTimeComplexity(e.target.value)} className={`${fieldCls} font-mono`} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Space</label>
                <input value={spaceComplexity} onChange={(e) => setSpaceComplexity(e.target.value)} className={`${fieldCls} font-mono`} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Notes (Optional)</label>
              <textarea
                value={detailedExplanationMarkdown}
                onChange={(e) => setDetailedExplanationMarkdown(e.target.value)}
                rows={2}
                placeholder="Optional"
                className={fieldCls}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Test Cases</span>
                <button
                  type="button"
                  onClick={addTestCaseRow}
                  className="inline-flex items-center gap-1 text-xs px-3 py-1 surface-soft rounded-full cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              {testCases.map((tc, idx) => (
                <div key={idx} className="grid sm:grid-cols-12 gap-2 items-center surface-soft p-2 rounded-xl">
                  <input
                    value={tc.inputArgs}
                    onChange={(e) => updateTestCase(idx, 'inputArgs', e.target.value)}
                    placeholder="Input"
                    className={`sm:col-span-5 font-mono ${fieldCls}`}
                  />
                  <input
                    value={tc.expectedOutput}
                    onChange={(e) => updateTestCase(idx, 'expectedOutput', e.target.value)}
                    placeholder="Expected"
                    className={`sm:col-span-5 font-mono ${fieldCls}`}
                  />
                  <label className="sm:col-span-2 flex items-center gap-1 text-xs px-1">
                    <input
                      type="checkbox"
                      checked={tc.isHidden}
                      onChange={(e) => updateTestCase(idx, 'isHidden', e.target.checked)}
                    />
                    <span>Hidden</span>
                  </label>
                </div>
              ))}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-semibold rounded-full hover:opacity-90 cursor-pointer"
            >
              Publish Problem
            </button>
          </form>

          <div className="xl:col-span-6 surface-card rounded-3xl overflow-hidden h-[700px]">
            <VsCompilerPane
              starterCode={officialSolutionCode}
              defaultInput={testCases[0]?.inputArgs || 'hello'}
              onCodeChange={(updated) => setOfficialSolutionCode(updated)}
            />
          </div>
        </div>
      )}

      {tab === 'roadmap' && (
        <form onSubmit={publishRoadmapNode} className="max-w-4xl surface-card rounded-3xl p-6 space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Phase #</label>
              <input type="number" value={phaseNumber} onChange={(e) => setPhaseNumber(Number(e.target.value))} className={fieldCls} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Phase Title</label>
              <input value={phaseTitle} onChange={(e) => setPhaseTitle(e.target.value)} className={fieldCls} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Order</label>
              <input type="number" value={orderIndex} onChange={(e) => setOrderIndex(Number(e.target.value))} className={fieldCls} />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Topic Title</label>
              <input value={nodeTitle} onChange={(e) => setNodeTitle(e.target.value)} placeholder="e.g. Sliding Window" className={fieldCls} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Theory Title</label>
              <input value={theoryTitle} onChange={(e) => setTheoryTitle(e.target.value)} placeholder="Optional" className={fieldCls} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Summary (Optional)</label>
            <input value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Optional" className={fieldCls} />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Notes (Optional)</label>
            <textarea value={contentMarkdown} onChange={(e) => setContentMarkdown(e.target.value)} rows={4} placeholder="Optional" className={fieldCls} />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Runnable C# Code</label>
            <textarea value={runnableStarterCode} onChange={(e) => setRunnableStarterCode(e.target.value)} rows={5} className={`${fieldCls} font-mono`} />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-semibold rounded-full cursor-pointer"
          >
            Save Node
          </button>
        </form>
      )}

      {tab === 'tickets' && (
        <div className="max-w-4xl space-y-4">
          {tickets.map((t) => (
            <div key={t.id} className="surface-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span>
                  #{t.id} {'\u2022'} {t.userName} {'\u2022'} {t.topic}
                </span>
                <span className="px-2.5 py-0.5 rounded-full surface-soft">{t.status}</span>
              </div>
              <h3 className="font-bold text-sm">{t.questionTitle}</h3>
              <p className="text-xs text-stone-600 dark:text-stone-300 whitespace-pre-wrap">{t.problemDescription}</p>
              {t.userCodeSnippet && (
                <pre className="surface-soft p-3 rounded-xl font-mono text-xs overflow-x-auto">{t.userCodeSnippet}</pre>
              )}
              <div className="flex gap-2 pt-1">
                <input
                  value={replies[t.id] ?? t.adminReply ?? ''}
                  onChange={(e) => setReplies((prev) => ({ ...prev, [t.id]: e.target.value }))}
                  placeholder="Write reply..."
                  className={`flex-1 ${fieldCls}`}
                />
                <button
                  onClick={() => replyTicket(t.id)}
                  className="px-4 py-2 bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-semibold rounded-full flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" /> Reply
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
'@

npx tsc -b
npm run build
Write-Host "Fixed encoding, contrast, Admin Studio compiler, and CS Unsplash homepage!" -ForegroundColor Green