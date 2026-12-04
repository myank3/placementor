$ErrorActionPreference = "Stop"
$root = (Get-Location).Path

if (-not (Test-Path (Join-Path $root "package.json"))) {
    throw "Run this inside E:\ReactProjects101\placementor-web where package.json exists."
}

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

function Save-Code([string]$RelPath, [string]$Content) {
    $full = Join-Path $root $RelPath
    $dir = Split-Path $full -Parent
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    [System.IO.File]::WriteAllText($full, $Content.TrimStart("`r", "`n"), $utf8NoBom)
    Write-Host "Wrote: $RelPath" -ForegroundColor Cyan
}

Save-Code ".env" @'
VITE_API_URL=https://localhost:7148
'@

Save-Code "index.html" @'
<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Placementor — C# DSA & Visual Studio Compiler Lab</title>
  </head>
  <body class="bg-[#1e1e1e] text-[#d4d4d4] antialiased">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
'@

Save-Code "vite.config.ts" @'
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    strictPort: true
  }
});
'@

Save-Code "src/index.css" @'
@import "tailwindcss";

@layer base {
  body {
    background-color: #1e1e1e;
    color: #d4d4d4;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }
}

::-webkit-scrollbar { width: 8px; height: 8px; }
::-webkit-scrollbar-track { background: #1e1e1e; }
::-webkit-scrollbar-thumb { background: #424242; border-radius: 4px; }
::-webkit-scrollbar-thumb:hover { background: #4f4f4f; }
'@

Save-Code "src/types/api.ts" @'
export interface TestCaseDto {
  id?: number;
  inputArgs: string;
  expectedOutput: string;
  isHidden: boolean;
}

export interface ProblemSummaryDto {
  id: number;
  publishDate: string;
  title: string;
  slug: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | string;
  topicTag: string;
}

export interface ProblemDetailDto extends ProblemSummaryDto {
  descriptionMarkdown: string;
  starterCode: string;
  officialSolutionCode: string;
  detailedExplanationMarkdown: string;
  timeComplexity: string;
  spaceComplexity: string;
  visibleTestCases: TestCaseDto[];
}

export interface CompilerErrorDto {
  code: string;
  message: string;
  line: number;
  column: number;
}

export interface TestCaseResultDto {
  testCaseId: number;
  passed: boolean;
  input: string;
  expected: string;
  actual: string | null;
  executionMs: number;
  runtimeError: string | null;
}

export interface ExecutionResultDto {
  compiled: boolean;
  errors: CompilerErrorDto[];
  stdout: string;
  returnValue: string | null;
  executionMs: number;
  runtimeError: string | null;
  testResults?: TestCaseResultDto[];
}

export interface RoadmapNodeDto {
  id: number;
  phaseNumber: number;
  phaseTitle: string;
  title: string;
  slug: string;
  summary: string;
  isUnlocked: boolean;
  isTheoryRead: boolean;
  solvedCount: number;
  totalProblems: number;
  theorySlug: string | null;
}

export interface TheoryArticleDto {
  id: number;
  roadmapNodeId: number;
  title: string;
  slug: string;
  contentMarkdown: string;
  runnableStarterCode: string;
  estimatedMinutes: number;
}

export interface HelpTicketDto {
  id: number;
  userName: string;
  topic: string;
  questionTitle: string;
  problemDescription: string;
  userCodeSnippet: string | null;
  status: 'Open' | 'Answered' | string;
  adminReply: string | null;
  createdAt: string;
}
'@

Save-Code "src/api/client.ts" @'
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'https://localhost:7148';

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pm_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry && !original.url?.includes('/api/Auth/')) {
      original._retry = true;
      try {
        const { data } = await axios.post(`${API_BASE}/api/Auth/refresh`, {}, { withCredentials: true });
        localStorage.setItem('pm_access_token', data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        localStorage.removeItem('pm_access_token');
      }
    }
    return Promise.reject(err);
  }
);
'@

Save-Code "src/context/AuthContext.tsx" @'
import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

export interface UserInfo {
  id: string;
  email: string;
  name: string;
  role: 'Admin' | 'User' | string;
}

interface AuthContextType {
  user: UserInfo | null;
  loading: boolean;
  loginWithToken: (token: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = async () => {
    const token = localStorage.getItem('pm_access_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get<UserInfo>('/api/Auth/me');
      setUser(data);
    } catch {
      localStorage.removeItem('pm_access_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMe();
  }, []);

  const loginWithToken = async (token: string) => {
    localStorage.setItem('pm_access_token', token);
    await fetchMe();
  };

  const logout = async () => {
    try {
      await api.post('/api/Auth/logout');
    } catch {}
    localStorage.removeItem('pm_access_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginWithToken, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
'@

Save-Code "src/components/ProtectedRoute.tsx" @'
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({
  children,
  adminOnly = false,
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="p-8 text-xs font-mono text-[#858585]">Initializing workspace...</div>;
  }

  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'Admin') return <Navigate to="/" replace />;

  return <>{children}</>;
};
'@

Save-Code "src/components/Navbar.tsx" @'
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Code2, Map, LifeBuoy, ShieldCheck, LogOut, Terminal } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  const navLink = (to: string, label: string, Icon: React.ElementType, locked = false) => {
    const active = pathname === to || (to !== '/' && pathname.startsWith(to));
    return (
      <Link
        to={to}
        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
          active
            ? 'bg-[#007acc] text-white'
            : 'text-[#cccccc] hover:bg-[#2a2d2e] hover:text-white'
        }`}
      >
        <Icon className="w-3.5 h-3.5" />
        <span>{label}</span>
        {locked && !user && <span className="text-[10px] opacity-75">🔒</span>}
      </Link>
    );
  };

  return (
    <header className="h-11 bg-[#252526] border-b border-[#3c3c3c] px-4 flex items-center justify-between select-none">
      <div className="flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-sm text-white tracking-tight">
          <span className="bg-[#007acc] p-1 rounded">
            <Code2 className="w-4 h-4 text-white" />
          </span>
          <span>Placementor</span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#333333] text-[#4ec9b0]">
            C# .NET
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLink('/workspace', 'Daily Problem', Terminal)}
          {navLink('/roadmap', 'Roadmap & Theory', Map, true)}
          {navLink('/ask-help', 'Ask Help', LifeBuoy, true)}
          {user?.role === 'Admin' && navLink('/admin', 'Admin Studio', ShieldCheck)}
        </nav>
      </div>

      <div className="flex items-center gap-3">
        {user ? (
          <>
            <span className="text-xs text-[#9cdcfe] font-mono hidden sm:inline">
              {user.name} ({user.role})
            </span>
            <button
              onClick={logout}
              className="flex items-center gap-1 text-xs px-2.5 py-1 rounded bg-[#333333] hover:bg-[#454545] text-[#cccccc]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className="text-xs px-3 py-1 rounded text-[#cccccc] hover:bg-[#333333]">
              Sign In
            </Link>
            <Link
              to="/register"
              className="text-xs px-3 py-1 rounded bg-[#007acc] hover:bg-[#0062a3] text-white font-medium"
            >
              Unlock Roadmap
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
'@

Save-Code "src/components/VsCompilerPane.tsx" @'
import React, { useEffect, useRef, useState } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import type * as Monaco from 'monaco-editor';
import { Play, CheckCircle2, RotateCcw, AlertCircle, Terminal, CheckSquare } from 'lucide-react';
import { api } from '../api/client';
import { ExecutionResultDto } from '../types/api';

interface Props {
  problemId?: number;
  starterCode: string;
  defaultInput?: string;
  externalCode?: string | null;
}

export const VsCompilerPane: React.FC<Props> = ({
  problemId,
  starterCode,
  defaultInput = '',
  externalCode,
}) => {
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
    if (externalCode) setCode(externalCode);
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
    <div className="flex flex-col h-full bg-[#1e1e1e]">
      <div className="h-9 bg-[#252526] border-b border-[#3c3c3c] flex items-center justify-between px-2 select-none">
        <div className="flex items-center h-full">
          <div className="h-full px-3 bg-[#1e1e1e] border-t-2 border-t-[#007acc] border-r border-r-[#3c3c3c] flex items-center gap-2 text-xs text-white font-mono">
            <span className="text-[#4ec9b0]">C#</span>
            <span>Solution.cs</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCode(starterCode)}
            title="Reset Starter Code"
            className="flex items-center gap-1 px-2 py-1 text-xs text-[#cccccc] hover:bg-[#333333] rounded"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            onClick={handleRun}
            disabled={running || submitting}
            className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-[#2ea043] hover:bg-[#268438] disabled:opacity-50 text-white rounded"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{running ? 'Building...' : 'Run Code'}</span>
          </button>

          {problemId && (
            <button
              onClick={handleSubmit}
              disabled={running || submitting}
              className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-[#007acc] hover:bg-[#0062a3] disabled:opacity-50 text-white rounded"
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
          theme="vs-dark"
          value={code}
          onChange={(val) => setCode(val ?? '')}
          onMount={handleEditorMount}
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            padding: { top: 12 },
          }}
        />
      </div>

      <div className="h-56 bg-[#181818] border-t border-[#3c3c3c] flex flex-col">
        <div className="h-8 bg-[#252526] border-b border-[#3c3c3c] px-2 flex items-center gap-1 text-xs select-none">
          <button
            onClick={() => setActiveDockTab('errors')}
            className={`px-2.5 py-1 flex items-center gap-1.5 rounded-t ${
              activeDockTab === 'errors' ? 'bg-[#181818] text-white border-t border-[#007acc]' : 'text-[#969696] hover:text-white'
            }`}
          >
            <AlertCircle className={`w-3.5 h-3.5 ${errorCount > 0 ? 'text-[#f14c4c]' : 'text-[#858585]'}`} />
            <span>Error List ({errorCount})</span>
          </button>

          {problemId && (
            <button
              onClick={() => setActiveDockTab('tests')}
              className={`px-2.5 py-1 flex items-center gap-1.5 rounded-t ${
                activeDockTab === 'tests' ? 'bg-[#181818] text-white border-t border-[#007acc]' : 'text-[#969696] hover:text-white'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5 text-[#4ec9b0]" />
              <span>Test Explorer</span>
            </button>
          )}

          <button
            onClick={() => setActiveDockTab('output')}
            className={`px-2.5 py-1 flex items-center gap-1.5 rounded-t ${
              activeDockTab === 'output' ? 'bg-[#181818] text-white border-t border-[#007acc]' : 'text-[#969696] hover:text-white'
            }`}
          >
            <Terminal className="w-3.5 h-3.5 text-[#dcdcaa]" />
            <span>Output</span>
          </button>

          <button
            onClick={() => setActiveDockTab('input')}
            className={`px-2.5 py-1 rounded-t ${
              activeDockTab === 'input' ? 'bg-[#181818] text-white border-t border-[#007acc]' : 'text-[#969696] hover:text-white'
            }`}
          >
            Custom Input
          </button>
        </div>

        <div className="flex-1 overflow-auto p-3 font-mono text-xs">
          {activeDockTab === 'errors' && (
            <>
              {errorCount === 0 ? (
                <div className="text-[#858585]">0 Errors, 0 Warnings.</div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-[#858585] border-b border-[#2d2d2d]">
                      <th className="py-1 pr-3">Code</th>
                      <th className="py-1 pr-3">Description</th>
                      <th className="py-1 pr-3">Line</th>
                      <th className="py-1">Col</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result!.errors.map((err, idx) => (
                      <tr
                        key={idx}
                        onClick={() => jumpToError(err.line, err.column)}
                        className="cursor-pointer hover:bg-[#2a2d2e] text-[#f48771] border-b border-[#252526]"
                      >
                        <td className="py-1.5 pr-3 font-bold">{err.code}</td>
                        <td className="py-1.5 pr-3 text-[#d4d4d4]">{err.message}</td>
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
                <div className="text-[#858585]">Click "Submit" to run all test cases.</div>
              ) : (
                result.testResults.map((tc, i) => (
                  <div
                    key={tc.testCaseId}
                    className={`p-2 rounded border ${
                      tc.passed
                        ? 'bg-[#14261a] border-[#2ea043]/40 text-[#7ee787]'
                        : 'bg-[#2b1517] border-[#f14c4c]/40 text-[#f48771]'
                    }`}
                  >
                    <div className="flex justify-between font-bold">
                      <span>Test Case #{i + 1}: {tc.passed ? 'PASSED ✓' : 'FAILED ✕'}</span>
                      <span>{tc.executionMs} ms</span>
                    </div>
                    <div className="mt-1 text-[#cccccc]">
                      Input: <span className="text-white">{tc.input}</span> | Expected:{' '}
                      <span className="text-white">{tc.expected}</span> | Actual:{' '}
                      <span className="text-white">{tc.actual ?? 'null'}</span>
                    </div>
                    {tc.runtimeError && <div className="mt-1 text-[#f14c4c]">{tc.runtimeError}</div>}
                  </div>
                ))
              )}
            </div>
          )}

          {activeDockTab === 'output' && (
            <div className="space-y-2">
              {!result ? (
                <div className="text-[#858585]">Press "Run Code" to compile and run Solution.Solve().</div>
              ) : (
                <>
                  <div className="text-[#858585]">
                    Build {result.compiled ? 'succeeded' : 'failed'} • {result.executionMs} ms
                  </div>
                  {result.runtimeError && (
                    <div className="p-2 bg-[#2b1517] text-[#f48771] rounded">
                      Runtime Exception: {result.runtimeError}
                    </div>
                  )}
                  {result.stdout && (
                    <div>
                      <div className="text-[#569cd6] mb-1">Console Output (Stdout):</div>
                      <pre className="bg-[#252526] p-2 rounded text-[#d4d4d4] whitespace-pre-wrap">{result.stdout}</pre>
                    </div>
                  )}
                  {result.returnValue !== null && (
                    <div>
                      <div className="text-[#4ec9b0] mb-1">Return Value:</div>
                      <pre className="bg-[#252526] p-2 rounded text-white">{result.returnValue}</pre>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeDockTab === 'input' && (
            <div>
              <label className="block text-[#858585] mb-1">Input passed to Solve(string input):</label>
              <textarea
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                rows={4}
                className="w-full bg-[#252526] border border-[#3c3c3c] rounded p-2 text-white focus:outline-none focus:border-[#007acc]"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
'@

Save-Code "src/pages/HomePage.tsx" @'
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Terminal, Map, BookOpen, LifeBuoy, Lock, ArrowRight, Cpu } from 'lucide-react';
import { api } from '../api/client';
import { ProblemDetailDto, ProblemSummaryDto } from '../types/api';
import { useAuth } from '../context/AuthContext';

export const HomePage: React.FC = () => {
  const { user } = useAuth();
  const [today, setToday] = useState<ProblemDetailDto | null>(null);
  const [archive, setArchive] = useState<ProblemSummaryDto[]>([]);

  useEffect(() => {
    api.get<ProblemDetailDto>('/api/Problems/today').then((r) => setToday(r.data)).catch(() => {});
    api.get<ProblemSummaryDto[]>('/api/Problems').then((r) => setArchive(r.data)).catch(() => {});
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-12">
      <section className="bg-[#252526] border border-[#3c3c3c] rounded-lg p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
        <div className="space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#007acc]/15 border border-[#007acc]/40 text-[#4fc1ff] text-xs font-mono">
            <Cpu className="w-3.5 h-3.5" />
            <span>Roslyn C# Compiler • Daily DSA • Structured Roadmap</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Practice C# Data Structures & Algorithms with Visual Studio Diagnostics.
          </h1>
          <p className="text-sm text-[#cccccc] leading-relaxed">
            Solve daily admin-published C# DSA challenges beside an interactive code editor with real CS compiler errors,
            official solutions, detailed explanations, a gated roadmap & theory hub, and a 1-on-1 doubt desk.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/workspace"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#007acc] hover:bg-[#0062a3] text-white text-sm font-medium rounded"
            >
              <Terminal className="w-4 h-4" />
              <span>Open C# Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={user ? '/roadmap' : '/login'}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#333333] hover:bg-[#3e3e42] text-white text-sm font-medium rounded"
            >
              <span>{user ? 'Open Roadmap & Theory' : 'Sign In for Roadmap & Theory'}</span>
            </Link>
          </div>
        </div>

        <div className="w-full lg:w-96 bg-[#1e1e1e] border border-[#3c3c3c] rounded-lg p-5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#4ec9b0] font-mono uppercase">Today's Question</span>
            {today && (
              <span className="px-2 py-0.5 rounded bg-[#252526] border border-[#3c3c3c] text-[#dcdcaa]">
                {today.difficulty}
              </span>
            )}
          </div>
          {today ? (
            <>
              <h2 className="text-lg font-bold text-white">{today.title}</h2>
              <p className="text-xs text-[#9cdcfe] font-mono">Topic: {today.topicTag}</p>
              <p className="text-xs text-[#a0a0a0] line-clamp-3">{today.descriptionMarkdown}</p>
              <Link
                to={`/workspace/${today.slug}`}
                className="block text-center w-full py-2 mt-2 bg-[#2ea043] hover:bg-[#268438] text-white text-xs font-semibold rounded"
              >
                Open Problem & Solution &rarr;
              </Link>
            </>
          ) : (
            <p className="text-xs text-[#858585]">
              No problem published for today yet. Sign in as Admin to post one.
            </p>
          )}
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-5">
        <div className="bg-[#252526] border border-[#3c3c3c] p-5 rounded-lg space-y-2">
          <Terminal className="w-5 h-5 text-[#007acc]" />
          <h3 className="font-semibold text-white text-sm">Split VS Compiler UI</h3>
          <p className="text-xs text-[#a0a0a0] leading-relaxed">
            Question, official C# solution, and detailed explanation on the left; C# editor with red error squiggles and Error List on the right.
          </p>
        </div>

        <div className="bg-[#252526] border border-[#3c3c3c] p-5 rounded-lg space-y-2">
          <BookOpen className="w-5 h-5 text-[#4ec9b0]" />
          <h3 className="font-semibold text-white text-sm flex items-center gap-2">
            <span>Roadmap & Theory (Logged-In)</span>
            {!user && <Lock className="w-3.5 h-3.5 text-[#dcdcaa]" />}
          </h3>
          <p className="text-xs text-[#a0a0a0] leading-relaxed">
            Authenticated users unlock the full C# DSA roadmap and interactive theory lessons with runnable C# snippets.
          </p>
        </div>

        <div className="bg-[#252526] border border-[#3c3c3c] p-5 rounded-lg space-y-2">
          <LifeBuoy className="w-5 h-5 text-[#ce9178]" />
          <h3 className="font-semibold text-white text-sm">Problem Help Desk</h3>
          <p className="text-xs text-[#a0a0a0] leading-relaxed">
            Submit your DSA doubts, compiler issues, and C# code snippets to get direct answers from Admin.
          </p>
        </div>
      </section>

      {archive.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-white">Published Problems</h2>
          <div className="bg-[#252526] border border-[#3c3c3c] rounded-lg divide-y divide-[#3c3c3c]">
            {archive.map((p) => (
              <Link
                key={p.id}
                to={`/workspace/${p.slug}`}
                className="flex items-center justify-between p-4 hover:bg-[#2a2d2e] transition-colors"
              >
                <div>
                  <div className="text-sm font-medium text-white">{p.title}</div>
                  <div className="text-xs text-[#858585] font-mono">
                    {p.publishDate} • {p.topicTag}
                  </div>
                </div>
                <span className="text-xs px-2.5 py-1 rounded bg-[#1e1e1e] text-[#4ec9b0] border border-[#3c3c3c]">
                  {p.difficulty}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
'@

Save-Code "src/pages/WorkspacePage.tsx" @'
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { BookOpen, CheckCircle, Copy } from 'lucide-react';
import { api } from '../api/client';
import { ProblemDetailDto } from '../types/api';
import { VsCompilerPane } from '../components/VsCompilerPane';

const DEFAULT_STARTER = `using System;
using System.Collections.Generic;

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
    return <div className="p-8 text-xs font-mono text-[#858585]">Loading C# DSA Workspace...</div>;
  }

  return (
    <div className="h-[calc(100vh-2.75rem)] grid grid-cols-1 lg:grid-cols-2 overflow-hidden">
      <div className="flex flex-col border-r border-[#3c3c3c] bg-[#1e1e1e] overflow-hidden">
        <div className="h-9 bg-[#252526] border-b border-[#3c3c3c] px-3 flex items-center gap-2 select-none">
          <button
            onClick={() => setLeftTab('problem')}
            className={`px-3 py-1 text-xs rounded flex items-center gap-1.5 ${
              leftTab === 'problem' ? 'bg-[#007acc] text-white' : 'text-[#cccccc] hover:bg-[#333333]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Problem Statement</span>
          </button>

          {problem && (
            <button
              onClick={() => setLeftTab('solution')}
              className={`px-3 py-1 text-xs rounded flex items-center gap-1.5 ${
                leftTab === 'solution' ? 'bg-[#007acc] text-white' : 'text-[#cccccc] hover:bg-[#333333]'
              }`}
            >
              <CheckCircle className="w-3.5 h-3.5 text-[#4ec9b0]" />
              <span>Solution & Detailed Explanation</span>
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!problem ? (
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-white">C# Compiler Sandbox</h2>
              <p className="text-xs text-[#a0a0a0]">
                No daily problem is published yet. Use the right-hand Visual Studio editor to compile and test C# code.
              </p>
            </div>
          ) : leftTab === 'problem' ? (
            <>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded bg-[#252526] border border-[#3c3c3c] text-[#4ec9b0]">
                    {problem.difficulty}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#252526] border border-[#3c3c3c] text-[#9cdcfe]">
                    {problem.topicTag}
                  </span>
                  <span className="text-[#858585] font-mono">{problem.publishDate}</span>
                </div>
                <h1 className="text-2xl font-bold text-white">{problem.title}</h1>
              </div>

              <div className="text-sm text-[#d4d4d4] whitespace-pre-wrap leading-relaxed">
                {problem.descriptionMarkdown}
              </div>

              {problem.visibleTestCases.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#858585]">Examples</h3>
                  {problem.visibleTestCases.map((tc, idx) => (
                    <div
                      key={idx}
                      className="bg-[#252526] border border-[#3c3c3c] rounded p-3 font-mono text-xs space-y-1"
                    >
                      <div>
                        <span className="text-[#569cd6]">Input:</span>{' '}
                        <span className="text-white">{tc.inputArgs}</span>
                      </div>
                      <div>
                        <span className="text-[#4ec9b0]">Output:</span>{' '}
                        <span className="text-white">{tc.expectedOutput}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">Official C# Solution</h2>
                <button
                  onClick={() => setLoadedCode(problem.officialSolutionCode)}
                  className="flex items-center gap-1.5 px-2.5 py-1 text-xs bg-[#252526] hover:bg-[#333333] border border-[#3c3c3c] text-[#4ec9b0] rounded"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Load into Editor</span>
                </button>
              </div>

              <pre className="bg-[#181818] border border-[#3c3c3c] rounded p-4 font-mono text-xs text-[#d4d4d4] overflow-x-auto leading-relaxed">
                {problem.officialSolutionCode}
              </pre>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#252526] border border-[#3c3c3c] p-3 rounded">
                  <div className="text-[11px] text-[#858585]">Time Complexity</div>
                  <div className="text-sm font-mono font-bold text-[#dcdcaa]">{problem.timeComplexity}</div>
                </div>
                <div className="bg-[#252526] border border-[#3c3c3c] p-3 rounded">
                  <div className="text-[11px] text-[#858585]">Space Complexity</div>
                  <div className="text-sm font-mono font-bold text-[#4ec9b0]">{problem.spaceComplexity}</div>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#3c3c3c]">
                <h3 className="text-base font-bold text-white">Detailed Explanation</h3>
                <div className="text-sm text-[#cccccc] whitespace-pre-wrap leading-relaxed">
                  {problem.detailedExplanationMarkdown}
                </div>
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

Save-Code "src/pages/RoadmapPage.tsx" @'
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, BookOpen, PlayCircle } from 'lucide-react';
import { api } from '../api/client';
import { RoadmapNodeDto } from '../types/api';

export const RoadmapPage: React.FC = () => {
  const [nodes, setNodes] = useState<RoadmapNodeDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<RoadmapNodeDto[]>('/api/Roadmap')
      .then((res) => setNodes(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-xs font-mono text-[#858585]">Loading C# DSA Roadmap...</div>;

  const grouped = nodes.reduce<Record<number, { title: string; items: RoadmapNodeDto[] }>>((acc, n) => {
    if (!acc[n.phaseNumber]) acc[n.phaseNumber] = { title: n.phaseTitle, items: [] };
    acc[n.phaseNumber].items.push(n);
    return acc;
  }, {});

  const completedTheory = nodes.filter((n) => n.isTheoryRead).length;
  const pct = nodes.length > 0 ? Math.round((completedTheory / nodes.length) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <div className="bg-[#252526] border border-[#3c3c3c] rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">C# DSA Roadmap & Theory</h1>
          <p className="text-xs text-[#a0a0a0] mt-1">
            Read theory guides and solve linked problems to unlock subsequent roadmap nodes.
          </p>
        </div>
        <div className="w-full sm:w-64 space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-[#cccccc]">Theory Completed</span>
            <span className="font-mono text-[#4ec9b0]">{pct}%</span>
          </div>
          <div className="h-2 bg-[#1e1e1e] rounded overflow-hidden">
            <div className="h-full bg-[#007acc] transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      {Object.keys(grouped).length === 0 ? (
        <div className="bg-[#252526] border border-[#3c3c3c] p-6 rounded-lg text-xs text-[#858585]">
          No roadmap nodes published yet. Admin can add phases and theory modules in Admin Studio.
        </div>
      ) : (
        Object.entries(grouped).map(([phaseNum, group]) => (
          <div key={phaseNum} className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#569cd6]">
              Phase {phaseNum}: {group.title}
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {group.items.map((node) => (
                <div
                  key={node.id}
                  className={`p-5 rounded-lg border ${
                    node.isUnlocked
                      ? 'bg-[#252526] border-[#3c3c3c]'
                      : 'bg-[#1a1a1a] border-[#2d2d2d] opacity-65'
                  } space-y-3`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-white text-base">{node.title}</h3>
                    {node.isTheoryRead ? (
                      <CheckCircle2 className="w-5 h-5 text-[#4ec9b0] shrink-0" />
                    ) : !node.isUnlocked ? (
                      <Lock className="w-4 h-4 text-[#858585] shrink-0" />
                    ) : (
                      <PlayCircle className="w-5 h-5 text-[#007acc] shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[#a0a0a0] leading-relaxed">{node.summary}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-[#3c3c3c] text-xs">
                    <span className="font-mono text-[#858585]">
                      Solved: {node.solvedCount}/{node.totalProblems}
                    </span>
                    {node.isUnlocked && node.theorySlug ? (
                      <Link
                        to={`/theory/${node.theorySlug}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#007acc] hover:bg-[#0062a3] text-white rounded font-medium"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{node.isTheoryRead ? 'Review Theory' : 'Start Theory'}</span>
                      </Link>
                    ) : (
                      <span className="text-[#858585]">Prerequisite locked</span>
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

Save-Code "src/pages/TheoryPage.tsx" @'
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock } from 'lucide-react';
import { api } from '../api/client';
import { TheoryArticleDto } from '../types/api';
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

  if (!article) return <div className="p-8 text-xs font-mono text-[#858585]">Loading Theory article...</div>;

  return (
    <div className="h-[calc(100vh-2.75rem)] grid grid-cols-1 lg:grid-cols-2 overflow-hidden">
      <div className="flex flex-col border-r border-[#3c3c3c] bg-[#1e1e1e] overflow-y-auto p-6 space-y-5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#4ec9b0] font-mono">
            <Clock className="w-3.5 h-3.5" />
            <span>{article.estimatedMinutes} min read</span>
          </span>

          <button
            onClick={handleComplete}
            disabled={marking}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#2ea043] hover:bg-[#268438] text-white text-xs font-semibold rounded"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{marking ? 'Saving...' : 'Mark Theory Complete'}</span>
          </button>
        </div>

        <h1 className="text-2xl font-bold text-white">{article.title}</h1>
        <div className="text-sm text-[#d4d4d4] whitespace-pre-wrap leading-relaxed">
          {article.contentMarkdown}
        </div>
      </div>

      <VsCompilerPane starterCode={article.runnableStarterCode} />
    </div>
  );
};
'@

Save-Code "src/pages/AskHelpPage.tsx" @'
import React, { useEffect, useState } from 'react';
import { Send, MessageSquareCode } from 'lucide-react';
import { api } from '../api/client';
import { HelpTicketDto } from '../types/api';

export const AskHelpPage: React.FC = () => {
  const [tickets, setTickets] = useState<HelpTicketDto[]>([]);
  const [topic, setTopic] = useState('Arrays & Hashing');
  const [questionTitle, setQuestionTitle] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [userCodeSnippet, setUserCodeSnippet] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTickets = () => {
    api.get<HelpTicketDto[]>('/api/Help/my-tickets').then((r) => setTickets(r.data));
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
        questionTitle,
        problemDescription,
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
    <div className="max-w-5xl mx-auto px-4 py-8 grid lg:grid-cols-2 gap-8">
      <form
        onSubmit={handleSubmit}
        className="bg-[#252526] border border-[#3c3c3c] rounded-lg p-6 space-y-4 h-fit"
      >
        <div className="flex items-center gap-2 text-white font-bold text-base">
          <MessageSquareCode className="w-5 h-5 text-[#007acc]" />
          <h2>Submit a DSA / C# Problem for Help</h2>
        </div>

        <div>
          <label className="block text-xs text-[#cccccc] mb-1">Topic</label>
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            required
            className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 text-xs text-white"
          />
        </div>

        <div>
          <label className="block text-xs text-[#cccccc] mb-1">Title</label>
          <input
            value={questionTitle}
            onChange={(e) => setQuestionTitle(e.target.value)}
            required
            placeholder="Describe the issue briefly..."
            className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 text-xs text-white"
          />
        </div>

        <div>
          <label className="block text-xs text-[#cccccc] mb-1">Problem Details</label>
          <textarea
            value={problemDescription}
            onChange={(e) => setProblemDescription(e.target.value)}
            required
            rows={4}
            className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 text-xs text-white"
          />
        </div>

        <div>
          <label className="block text-xs text-[#cccccc] mb-1">C# Code Snippet (Optional)</label>
          <textarea
            value={userCodeSnippet}
            onChange={(e) => setUserCodeSnippet(e.target.value)}
            rows={5}
            className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 font-mono text-xs text-[#d4d4d4]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2 bg-[#007acc] hover:bg-[#0062a3] text-white text-xs font-semibold rounded flex items-center justify-center gap-1.5"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{submitting ? 'Submitting...' : 'Submit Help Request'}</span>
        </button>
      </form>

      <div className="space-y-4">
        <h2 className="text-base font-bold text-white">Your Help Requests ({tickets.length})</h2>
        {tickets.length === 0 ? (
          <div className="bg-[#252526] border border-[#3c3c3c] p-5 rounded-lg text-xs text-[#858585]">
            No help requests submitted yet.
          </div>
        ) : (
          tickets.map((t) => (
            <div key={t.id} className="bg-[#252526] border border-[#3c3c3c] rounded-lg p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#9cdcfe]">{t.topic}</span>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded font-medium ${
                    t.status === 'Answered'
                      ? 'bg-[#2ea043]/20 text-[#7ee787]'
                      : 'bg-[#dcdcaa]/20 text-[#dcdcaa]'
                  }`}
                >
                  {t.status}
                </span>
              </div>
              <h3 className="font-bold text-white text-sm">{t.questionTitle}</h3>
              <p className="text-xs text-[#cccccc] whitespace-pre-wrap">{t.problemDescription}</p>
              {t.userCodeSnippet && (
                <pre className="bg-[#181818] border border-[#3c3c3c] p-2.5 rounded font-mono text-xs text-[#d4d4d4] overflow-x-auto">
                  {t.userCodeSnippet}
                </pre>
              )}
              {t.adminReply && (
                <div className="bg-[#1e1e1e] border-l-2 border-[#007acc] p-3 rounded text-xs space-y-1">
                  <div className="font-bold text-[#4fc1ff]">Admin Reply:</div>
                  <div className="text-[#d4d4d4] whitespace-pre-wrap">{t.adminReply}</div>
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

Save-Code "src/pages/AdminStudioPage.tsx" @'
import React, { useEffect, useState } from 'react';
import { Plus, Send } from 'lucide-react';
import { api } from '../api/client';
import { HelpTicketDto, TestCaseDto } from '../types/api';

export const AdminStudioPage: React.FC = () => {
  const [tab, setTab] = useState<'problem' | 'roadmap' | 'tickets'>('problem');

  const [publishDate, setPublishDate] = useState(new Date().toISOString().slice(0, 10));
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [topicTag, setTopicTag] = useState('Arrays & Hashing');
  const [descriptionMarkdown, setDescriptionMarkdown] = useState('');
  const [starterCode, setStarterCode] = useState(
    `using System;\n\npublic class Solution\n{\n    public string Solve(string input)\n    {\n        return "";\n    }\n}`
  );
  const [officialSolutionCode, setOfficialSolutionCode] = useState('');
  const [detailedExplanationMarkdown, setDetailedExplanationMarkdown] = useState('');
  const [timeComplexity, setTimeComplexity] = useState('O(n)');
  const [spaceComplexity, setSpaceComplexity] = useState('O(n)');
  const [testCases, setTestCases] = useState<TestCaseDto[]>([
    { inputArgs: 'hello', expectedOutput: 'olleh', isHidden: false },
  ]);

  const [phaseNumber, setPhaseNumber] = useState(1);
  const [phaseTitle, setPhaseTitle] = useState('C# Foundations & Complexity');
  const [nodeTitle, setNodeTitle] = useState('');
  const [orderIndex, setOrderIndex] = useState(1);
  const [summary, setSummary] = useState('');
  const [theoryTitle, setTheoryTitle] = useState('');
  const [contentMarkdown, setContentMarkdown] = useState('');
  const [runnableStarterCode, setRunnableStarterCode] = useState(
    `using System;\n\npublic class Solution\n{\n    public string Solve(string input)\n    {\n        Console.WriteLine("Running theory snippet...");\n        return "OK";\n    }\n}`
  );

  const [tickets, setTickets] = useState<HelpTicketDto[]>([]);
  const [replies, setReplies] = useState<Record<number, string>>({});

  useEffect(() => {
    if (tab === 'tickets') {
      api.get<HelpTicketDto[]>('/api/Help/all').then((r) => setTickets(r.data));
    }
  }, [tab]);

  const addTestCaseRow = () =>
    setTestCases((prev) => [...prev, { inputArgs: '', expectedOutput: '', isHidden: false }]);

  const updateTestCase = (idx: number, field: keyof TestCaseDto, value: string | boolean) =>
    setTestCases((prev) => prev.map((tc, i) => (i === idx ? { ...tc, [field]: value } : tc)));

  const publishProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/api/Problems', {
      publishDate,
      title,
      difficulty,
      topicTag,
      descriptionMarkdown,
      starterCode,
      officialSolutionCode,
      detailedExplanationMarkdown,
      timeComplexity,
      spaceComplexity,
      roadmapNodeId: null,
      testCases,
    });
    alert('Daily C# DSA Problem published!');
    setTitle('');
    setDescriptionMarkdown('');
    setOfficialSolutionCode('');
    setDetailedExplanationMarkdown('');
  };

  const publishRoadmapNode = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/api/Roadmap/admin/nodes', {
      phaseNumber,
      phaseTitle,
      title: nodeTitle,
      orderIndex,
      prerequisiteNodeId: null,
      summary,
      theoryTitle,
      contentMarkdown,
      runnableStarterCode,
      estimatedMinutes: 8,
    });
    alert('Roadmap Node & Theory published!');
    setNodeTitle('');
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
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3c3c3c] pb-3">
        <h1 className="text-xl font-bold text-white">Placementor Admin Studio</h1>
        <div className="flex gap-2 text-xs">
          <button
            onClick={() => setTab('problem')}
            className={`px-3 py-1.5 rounded ${tab === 'problem' ? 'bg-[#007acc] text-white' : 'bg-[#252526] text-[#cccccc]'}`}
          >
            Daily Problem
          </button>
          <button
            onClick={() => setTab('roadmap')}
            className={`px-3 py-1.5 rounded ${tab === 'roadmap' ? 'bg-[#007acc] text-white' : 'bg-[#252526] text-[#cccccc]'}`}
          >
            Roadmap & Theory
          </button>
          <button
            onClick={() => setTab('tickets')}
            className={`px-3 py-1.5 rounded ${tab === 'tickets' ? 'bg-[#007acc] text-white' : 'bg-[#252526] text-[#cccccc]'}`}
          >
            Help Desk Tickets
          </button>
        </div>
      </div>

      {tab === 'problem' && (
        <form onSubmit={publishProblem} className="bg-[#252526] border border-[#3c3c3c] rounded-lg p-6 space-y-4">
          <div className="grid sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs text-[#cccccc] mb-1">Publish Date</label>
              <input
                type="date"
                value={publishDate}
                onChange={(e) => setPublishDate(e.target.value)}
                required
                className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#cccccc] mb-1">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-2.5 py-1.5 text-xs text-white"
              >
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#cccccc] mb-1">Topic Tag</label>
              <input
                value={topicTag}
                onChange={(e) => setTopicTag(e.target.value)}
                required
                className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-2.5 py-1.5 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#cccccc] mb-1">Question Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Reverse Words in a String"
              className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-[#cccccc] mb-1">Problem Statement</label>
            <textarea
              value={descriptionMarkdown}
              onChange={(e) => setDescriptionMarkdown(e.target.value)}
              required
              rows={4}
              className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#cccccc] mb-1">Starter C# Boilerplate</label>
              <textarea
                value={starterCode}
                onChange={(e) => setStarterCode(e.target.value)}
                required
                rows={6}
                className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 font-mono text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#cccccc] mb-1">Official C# Solution</label>
              <textarea
                value={officialSolutionCode}
                onChange={(e) => setOfficialSolutionCode(e.target.value)}
                required
                rows={6}
                className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 font-mono text-xs text-[#4ec9b0]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#cccccc] mb-1">Time Complexity</label>
              <input
                value={timeComplexity}
                onChange={(e) => setTimeComplexity(e.target.value)}
                className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-1.5 font-mono text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#cccccc] mb-1">Space Complexity</label>
              <input
                value={spaceComplexity}
                onChange={(e) => setSpaceComplexity(e.target.value)}
                className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-1.5 font-mono text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#cccccc] mb-1">Detailed Explanation</label>
            <textarea
              value={detailedExplanationMarkdown}
              onChange={(e) => setDetailedExplanationMarkdown(e.target.value)}
              required
              rows={5}
              className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#cccccc]">Test Cases</span>
              <button
                type="button"
                onClick={addTestCaseRow}
                className="inline-flex items-center gap-1 text-xs px-2 py-1 bg-[#333333] hover:bg-[#3e3e42] text-white rounded"
              >
                <Plus className="w-3.5 h-3.5" /> Add Case
              </button>
            </div>
            {testCases.map((tc, idx) => (
              <div key={idx} className="grid sm:grid-cols-12 gap-2 items-center bg-[#1e1e1e] p-2 rounded border border-[#3c3c3c]">
                <input
                  value={tc.inputArgs}
                  onChange={(e) => updateTestCase(idx, 'inputArgs', e.target.value)}
                  placeholder="Input"
                  className="sm:col-span-5 bg-[#252526] border border-[#3c3c3c] rounded px-2 py-1 font-mono text-xs text-white"
                />
                <input
                  value={tc.expectedOutput}
                  onChange={(e) => updateTestCase(idx, 'expectedOutput', e.target.value)}
                  placeholder="Expected Output"
                  className="sm:col-span-5 bg-[#252526] border border-[#3c3c3c] rounded px-2 py-1 font-mono text-xs text-[#4ec9b0]"
                />
                <label className="sm:col-span-2 flex items-center gap-1.5 text-xs text-[#cccccc]">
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
            className="px-4 py-2 bg-[#2ea043] hover:bg-[#268438] text-white text-xs font-semibold rounded"
          >
            Publish Daily Problem
          </button>
        </form>
      )}

      {tab === 'roadmap' && (
        <form onSubmit={publishRoadmapNode} className="bg-[#252526] border border-[#3c3c3c] rounded-lg p-6 space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-[#cccccc] mb-1">Phase Number</label>
              <input
                type="number"
                value={phaseNumber}
                onChange={(e) => setPhaseNumber(Number(e.target.value))}
                className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#cccccc] mb-1">Phase Title</label>
              <input
                value={phaseTitle}
                onChange={(e) => setPhaseTitle(e.target.value)}
                required
                className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#cccccc] mb-1">Order Index</label>
              <input
                type="number"
                value={orderIndex}
                onChange={(e) => setOrderIndex(Number(e.target.value))}
                className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-1.5 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#cccccc] mb-1">Roadmap Topic Title</label>
              <input
                value={nodeTitle}
                onChange={(e) => setNodeTitle(e.target.value)}
                required
                placeholder="e.g. Sliding Window"
                className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#cccccc] mb-1">Theory Article Title</label>
              <input
                value={theoryTitle}
                onChange={(e) => setTheoryTitle(e.target.value)}
                required
                placeholder="e.g. Sliding Window Pattern in C#"
                className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#cccccc] mb-1">Node Summary</label>
            <input
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              required
              className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-[#cccccc] mb-1">Theory Lesson Content</label>
            <textarea
              value={contentMarkdown}
              onChange={(e) => setContentMarkdown(e.target.value)}
              required
              rows={6}
              className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-[#cccccc] mb-1">Runnable Theory C# Code</label>
            <textarea
              value={runnableStarterCode}
              onChange={(e) => setRunnableStarterCode(e.target.value)}
              rows={5}
              className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 font-mono text-xs text-[#4ec9b0]"
            />
          </div>

          <button
            type="submit"
            className="px-4 py-2 bg-[#007acc] hover:bg-[#0062a3] text-white text-xs font-semibold rounded"
          >
            Save Roadmap Node & Theory
          </button>
        </form>
      )}

      {tab === 'tickets' && (
        <div className="space-y-4">
          {tickets.map((t) => (
            <div key={t.id} className="bg-[#252526] border border-[#3c3c3c] rounded-lg p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-[#9cdcfe]">
                  #{t.id} • {t.userName} • {t.topic}
                </span>
                <span className="px-2 py-0.5 rounded bg-[#1e1e1e] text-[#dcdcaa]">{t.status}</span>
              </div>
              <h3 className="font-bold text-white text-sm">{t.questionTitle}</h3>
              <p className="text-xs text-[#cccccc] whitespace-pre-wrap">{t.problemDescription}</p>
              {t.userCodeSnippet && (
                <pre className="bg-[#181818] border border-[#3c3c3c] p-2.5 rounded font-mono text-xs text-[#d4d4d4] overflow-x-auto">
                  {t.userCodeSnippet}
                </pre>
              )}
              <div className="flex gap-2 pt-2">
                <input
                  value={replies[t.id] ?? t.adminReply ?? ''}
                  onChange={(e) => setReplies((prev) => ({ ...prev, [t.id]: e.target.value }))}
                  placeholder="Write solution or explanation reply..."
                  className="flex-1 bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-1.5 text-xs text-white"
                />
                <button
                  onClick={() => replyTicket(t.id)}
                  className="px-3 py-1.5 bg-[#007acc] hover:bg-[#0062a3] text-white text-xs font-medium rounded flex items-center gap-1"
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

Save-Code "src/pages/AuthPages.tsx" @'
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { loginWithToken } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { data } = await api.post<{ accessToken: string }>('/api/Auth/login', { email, password });
      await loginWithToken(data.accessToken);
      navigate('/roadmap');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  const apiBase = import.meta.env.VITE_API_URL || 'https://localhost:7148';

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <form onSubmit={handleLogin} className="bg-[#252526] border border-[#3c3c3c] rounded-lg p-6 space-y-4">
        <h1 className="text-xl font-bold text-white">Sign In to Placementor</h1>
        <p className="text-xs text-[#a0a0a0]">Access your C# DSA Roadmap, Theory modules, and Help Desk.</p>

        {error && <div className="p-2.5 bg-[#2b1517] text-[#f48771] text-xs rounded">{error}</div>}

        <div>
          <label className="block text-xs text-[#cccccc] mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 text-xs text-white"
          />
        </div>

        <div>
          <label className="block text-xs text-[#cccccc] mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 text-xs text-white"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 bg-[#007acc] hover:bg-[#0062a3] text-white text-xs font-semibold rounded"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        <a
          href={`${apiBase}/api/Auth/google-login`}
          className="block text-center w-full py-2 bg-[#333333] hover:bg-[#3e3e42] text-white text-xs font-medium rounded"
        >
          Continue with Google
        </a>

        <div className="text-xs text-[#858585] flex justify-between pt-2">
          <Link to="/register" className="text-[#4fc1ff] hover:underline">Create an account</Link>
          <Link to="/workspace" className="hover:text-white">Try Compiler Guest &rarr;</Link>
        </div>
      </form>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const { data } = await api.post<{ message: string }>('/api/Auth/register', {
        fullName,
        email,
        password,
      });
      setMessage(data.message);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed.');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <form onSubmit={handleRegister} className="bg-[#252526] border border-[#3c3c3c] rounded-lg p-6 space-y-4">
        <h1 className="text-xl font-bold text-white">Create Placementor Account</h1>
        {message && <div className="p-2.5 bg-[#14261a] text-[#7ee787] text-xs rounded">{message}</div>}
        {error && <div className="p-2.5 bg-[#2b1517] text-[#f48771] text-xs rounded">{error}</div>}

        <div>
          <label className="block text-xs text-[#cccccc] mb-1">Full Name</label>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 text-xs text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-[#cccccc] mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 text-xs text-white"
          />
        </div>
        <div>
          <label className="block text-xs text-[#cccccc] mb-1">Password (min 6 chars)</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            className="w-full bg-[#1e1e1e] border border-[#3c3c3c] rounded px-3 py-2 text-xs text-white"
          />
        </div>
        <button type="submit" className="w-full py-2 bg-[#007acc] hover:bg-[#0062a3] text-white text-xs font-semibold rounded">
          Register
        </button>
        <div className="text-xs text-[#858585]">
          Already registered? <Link to="/login" className="text-[#4fc1ff] hover:underline">Sign In</Link>
        </div>
      </form>
    </div>
  );
};

export const ConfirmEmailPage: React.FC = () => {
  const [params] = useSearchParams();
  const [status, setStatus] = useState('Verifying email...');

  useEffect(() => {
    const email = params.get('email');
    const token = params.get('token');
    if (!email || !token) {
      setStatus('Missing verification parameters.');
      return;
    }
    api
      .post('/api/Auth/confirm-email', { email, token })
      .then((r) => setStatus(r.data.message || 'Email confirmed! You can sign in now.'))
      .catch((e) => setStatus(e.response?.data?.message || 'Verification failed.'));
  }, [params]);

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-[#252526] border border-[#3c3c3c] rounded-lg p-6 space-y-4 text-center">
        <p className="text-sm text-white">{status}</p>
        <Link to="/login" className="inline-block px-4 py-2 bg-[#007acc] text-white text-xs font-semibold rounded">
          Go to Sign In
        </Link>
      </div>
    </div>
  );
};

export const GoogleSuccessPage: React.FC = () => {
  const [params] = useSearchParams();
  const { loginWithToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const token = params.get('token');
    if (token) {
      loginWithToken(token).then(() => navigate('/roadmap', { replace: true }));
    } else {
      navigate('/login', { replace: true });
    }
  }, [params]);

  return <div className="p-8 text-xs font-mono text-[#858585]">Completing Google sign-in...</div>;
};
'@

Save-Code "src/App.tsx" @'
import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { WorkspacePage } from './pages/WorkspacePage';
import { RoadmapPage } from './pages/RoadmapPage';
import { TheoryPage } from './pages/TheoryPage';
import { AskHelpPage } from './pages/AskHelpPage';
import { AdminStudioPage } from './pages/AdminStudioPage';
import { ConfirmEmailPage, GoogleSuccessPage, LoginPage, RegisterPage } from './pages/AuthPages';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-[#1e1e1e] text-[#d4d4d4]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/workspace" element={<WorkspacePage />} />
              <Route path="/workspace/:slug" element={<WorkspacePage />} />
              <Route path="/roadmap" element={<ProtectedRoute><RoadmapPage /></ProtectedRoute>} />
              <Route path="/theory/:slug" element={<ProtectedRoute><TheoryPage /></ProtectedRoute>} />
              <Route path="/ask-help" element={<ProtectedRoute><AskHelpPage /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute adminOnly><AdminStudioPage /></ProtectedRoute>} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/confirm-email" element={<ConfirmEmailPage />} />
              <Route path="/auth/google/success" element={<GoogleSuccessPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
'@

Save-Code "src/main.tsx" @'
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
'@

npm run build
Write-Host "Placementor UI built cleanly on port 3000!" -ForegroundColor Green