import { registerCSharpIntelliSense } from "../utils/csharpIntelliSense";
import React, { useEffect, useRef, useState } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import type * as Monaco from 'monaco-editor';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import type { CompilerErrorDto, ExecutionResultDto, HelpTicketDto, ProblemSummaryDto, TestCaseDto } from '../types/api';

interface ProblemPreset {
  label: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topicTag: string;
  timeComplexity: string;
  spaceComplexity: string;
  statement: string;
  starterCode: string;
  solutionCode: string;
  notes: string;
  testCases: TestCaseDto[];
}

interface CaseCheckResult {
  index: number;
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
  ms: number;
  error?: string | null;
}

const CHALLENGE_PRESETS: ProblemPreset[] = [
  {
    label: 'First Unique Char',
    title: 'First Non-Repeating Character',
    difficulty: 'Easy',
    topicTag: 'Arrays & Hashing',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    statement:
      'Given a lowercase string s, return the first character that does not repeat anywhere in the string. If every character repeats or the string is empty, return "-1".',
    starterCode: `using System;\nusing System.Collections.Generic;\n\npublic class Solution\n{\n    public string Solve(string input)\n    {\n        return "-1";\n    }\n}`,
    solutionCode: `using System;\nusing System.Collections.Generic;\n\npublic class Solution\n{\n    public string Solve(string input)\n    {\n        if (string.IsNullOrEmpty(input)) return "-1";\n        var freq = new Dictionary<char, int>();\n        foreach (char c in input)\n            freq[c] = freq.TryGetValue(c, out int n) ? n + 1 : 1;\n        foreach (char c in input)\n            if (freq[c] == 1) return c.ToString();\n        return "-1";\n    }\n}`,
    notes: 'Two-pass frequency dictionary in O(n) time and O(1) alphabet space.',
    testCases: [
      { inputArgs: 'leetcode', expectedOutput: 'l', isHidden: false },
      { inputArgs: 'loveleetcode', expectedOutput: 'v', isHidden: false },
      { inputArgs: 'aabb', expectedOutput: '-1', isHidden: true },
    ],
  },
  {
    label: 'Valid Parentheses',
    title: 'Balanced Brackets Check',
    difficulty: 'Easy',
    topicTag: 'Stack',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    statement:
      'Given a string containing only (), {}, and [], return "true" if the brackets are closed in the correct order, otherwise return "false".',
    starterCode: `using System;\nusing System.Collections.Generic;\n\npublic class Solution\n{\n    public string Solve(string input)\n    {\n        return "false";\n    }\n}`,
    solutionCode: `using System;\nusing System.Collections.Generic;\n\npublic class Solution\n{\n    public string Solve(string input)\n    {\n        var stack = new Stack<char>();\n        foreach (char c in input)\n        {\n            if (c == '(') stack.Push(')');\n            else if (c == '{') stack.Push('}');\n            else if (c == '[') stack.Push(']');\n            else if (stack.Count == 0 || stack.Pop() != c) return "false";\n        }\n        return stack.Count == 0 ? "true" : "false";\n    }\n}`,
    notes: 'Push expected closing brackets onto a Stack<char> and match on closing tokens.',
    testCases: [
      { inputArgs: '()[]{}', expectedOutput: 'true', isHidden: false },
      { inputArgs: '([)]', expectedOutput: 'false', isHidden: false },
      { inputArgs: '{[]}', expectedOutput: 'true', isHidden: true },
    ],
  },
  {
    label: 'Two Sum Indices',
    title: 'Pair With Target Sum',
    difficulty: 'Medium',
    topicTag: 'Arrays & Hashing',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    statement:
      'Input format: "2,7,11,15|9" (comma-separated integers followed by pipe and target). Return "i,j" for the two 0-based indices whose values sum to target.',
    starterCode: `using System;\nusing System.Collections.Generic;\n\npublic class Solution\n{\n    public string Solve(string input)\n    {\n        return "-1,-1";\n    }\n}`,
    solutionCode: `using System;\nusing System.Collections.Generic;\n\npublic class Solution\n{\n    public string Solve(string input)\n    {\n        var parts = input.Split('|');\n        var nums = Array.ConvertAll(parts[0].Split(','), int.Parse);\n        int target = int.Parse(parts[1]);\n        var seen = new Dictionary<int, int>();\n        for (int i = 0; i < nums.Length; i++)\n        {\n            int need = target - nums[i];\n            if (seen.TryGetValue(need, out int idx)) return $"{idx},{i}";\n            seen[nums[i]] = i;\n        }\n        return "-1,-1";\n    }\n}`,
    notes: 'Single-pass complement lookup using Dictionary<int, int>.',
    testCases: [
      { inputArgs: '2,7,11,15|9', expectedOutput: '0,1', isHidden: false },
      { inputArgs: '3,2,4|6', expectedOutput: '1,2', isHidden: false },
      { inputArgs: '3,3|6', expectedOutput: '0,1', isHidden: true },
    ],
  },
  {
    label: 'Binary Search',
    title: 'Sorted Array Target Search',
    difficulty: 'Easy',
    topicTag: 'Binary Search',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    statement:
      'Input format: "-1,0,3,5,9,12|9". Return the 0-based index of target in the sorted array, or "-1" if absent.',
    starterCode: `using System;\n\npublic class Solution\n{\n    public string Solve(string input)\n    {\n        return "-1";\n    }\n}`,
    solutionCode: `using System;\n\npublic class Solution\n{\n    public string Solve(string input)\n    {\n        var parts = input.Split('|');\n        var nums = Array.ConvertAll(parts[0].Split(','), int.Parse);\n        int target = int.Parse(parts[1]);\n        int l = 0, r = nums.Length - 1;\n        while (l <= r)\n        {\n            int m = l + (r - l) / 2;\n            if (nums[m] == target) return m.ToString();\n            if (nums[m] < target) l = m + 1;\n            else r = m - 1;\n        }\n        return "-1";\n    }\n}`,
    notes: 'Halve the search interval on each step in O(log n) time.',
    testCases: [
      { inputArgs: '-1,0,3,5,9,12|9', expectedOutput: '4', isHidden: false },
      { inputArgs: '-1,0,3,5,9,12|2', expectedOutput: '-1', isHidden: false },
    ],
  },
];

const QUICK_TOPICS = [
  'Arrays & Hashing',
  'Two Pointers',
  'Sliding Window',
  'Stack',
  'Binary Search',
  'Trees & Graphs',
  'Dynamic Programming',
];

const DEFAULT_CS_BOILERPLATE = `using System;
using System.Collections.Generic;

public class Solution
{
    public string Solve(string input)
    {
        return "";
    }
}`;

const SAMPLE_CS_SOLUTION = `using System;
using System.Collections.Generic;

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
  'w-full surface-soft rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-shadow';

export const AdminStudioPage: React.FC = () => {
  const { pathname } = useLocation();
  const { isDark } = useTheme();

  const activeSection: 'problems' | 'roadmap' | 'help-desk' =
    pathname === '/admin/roadmap'
      ? 'roadmap'
      : pathname === '/admin/help-desk'
      ? 'help-desk'
      : 'problems';

  const [previewCard, setPreviewCard] = useState(false);
  const [editorTarget, setEditorTarget] = useState<'solution' | 'starter'>('solution');
  const [expandedIde, setExpandedIde] = useState(false);
  const [fontSize, setFontSize] = useState(14);
  const [publishing, setPublishing] = useState(false);
  const [savingNode, setSavingNode] = useState(false);

  // Problem state
  const [publishDate, setPublishDate] = useState(new Date().toISOString().slice(0, 10));
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [topicTag, setTopicTag] = useState('Arrays & Hashing');
  const [descriptionMarkdown, setDescriptionMarkdown] = useState('');
  const [starterCode, setStarterCode] = useState(DEFAULT_CS_BOILERPLATE);
  const [officialSolutionCode, setOfficialSolutionCode] = useState(SAMPLE_CS_SOLUTION);
  const [detailedExplanationMarkdown, setDetailedExplanationMarkdown] = useState('');
  const [timeComplexity, setTimeComplexity] = useState('O(n)');
  const [spaceComplexity, setSpaceComplexity] = useState('O(n)');
  const [testCases, setTestCases] = useState<TestCaseDto[]>([
    { inputArgs: 'hello', expectedOutput: 'olleh', isHidden: false },
    { inputArgs: 'placementor', expectedOutput: 'rotnemecalp', isHidden: true },
  ]);

  // Admin Compiler & Test Runner state
  const [singleInput, setSingleInput] = useState('hello');
  const [runningSingle, setRunningSingle] = useState(false);
  const [verifyingAll, setVerifyingAll] = useState(false);
  const [singleResult, setSingleResult] = useState<ExecutionResultDto | null>(null);
  const [batchResults, setBatchResults] = useState<CaseCheckResult[]>([]);
  const [compilerErrors, setCompilerErrors] = useState<CompilerErrorDto[]>([]);
  const [ideDockTab, setIdeDockTab] = useState<'batch' | 'output' | 'errors' | 'input'>('batch');

  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<typeof Monaco | null>(null);

  // Roadmap state
  const [phaseNumber, setPhaseNumber] = useState(1);
  const [phaseTitle, setPhaseTitle] = useState('C# Foundations & Complexity');
  const [nodeTitle, setNodeTitle] = useState('');
  const [orderIndex, setOrderIndex] = useState(1);
  const [summary, setSummary] = useState('');
  const [theoryTitle, setTheoryTitle] = useState('');
  const [contentMarkdown, setContentMarkdown] = useState('');
  const [runnableStarterCode, setRunnableStarterCode] = useState(SAMPLE_CS_SOLUTION);

  // Tickets & recent
  const [tickets, setTickets] = useState<HelpTicketDto[]>([]);
  const [ticketFilter, setTicketFilter] = useState<'All' | 'Open' | 'Answered'>('All');
  const [recentProblems, setRecentProblems] = useState<ProblemSummaryDto[]>([]);
  const [replies, setReplies] = useState<Record<number, string>>({});
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadMeta = () => {
    api.get<ProblemSummaryDto[]>('/api/Problems').then((r) => setRecentProblems(r.data.slice(0, 6))).catch(() => {});
    api.get<HelpTicketDto[]>('/api/Help/all').then((r) => setTickets(r.data)).catch(() => {});
  };

  useEffect(() => {
    loadMeta();
  }, []);

  useEffect(() => {
    if (!editorRef.current || !monacoRef.current) return;
    const model = editorRef.current.getModel();
    if (!model) return;
    const markers: Monaco.editor.IMarkerData[] = compilerErrors.map((err) => ({
      severity: monacoRef.current!.MarkerSeverity.Error,
      code: err.code,
      message: `${err.code}: ${err.message}`,
      startLineNumber: Math.max(1, err.line),
      startColumn: Math.max(1, err.column),
      endLineNumber: Math.max(1, err.line),
      endColumn: Math.max(1, err.column + 8),
    }));
    monacoRef.current.editor.setModelMarkers(model, 'roslyn', markers);
  }, [compilerErrors]);

  const jumpToError = (line: number, column: number) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    editorRef.current.setPosition({ lineNumber: line, column });
    editorRef.current.revealLineInCenter(line);
  };

  const applyPreset = (p: ProblemPreset) => {
    setTitle(p.title);
    setDifficulty(p.difficulty);
    setTopicTag(p.topicTag);
    setTimeComplexity(p.timeComplexity);
    setSpaceComplexity(p.spaceComplexity);
    setDescriptionMarkdown(p.statement);
    setStarterCode(p.starterCode);
    setOfficialSolutionCode(p.solutionCode);
    setDetailedExplanationMarkdown(p.notes);
    setTestCases(p.testCases.map((tc) => ({ ...tc })));
    setSingleInput(p.testCases[0]?.inputArgs || '');
    setEditorTarget('solution');
    setBatchResults([]);
    setSingleResult(null);
    setCompilerErrors([]);
    setStatusMsg(`Loaded blueprint: ${p.title}`);
  };

  const generateStarterFromSolution = () => {
    const usings = officialSolutionCode
      .split('\n')
      .filter((line) => line.trim().startsWith('using '))
      .join('\n');
    const header = usings || 'using System;\nusing System.Collections.Generic;';
    const boilerplate = `${header}\n\npublic class Solution\n{\n    public string Solve(string input)\n    {\n        // Write your C# solution here\n        return "";\n    }\n}`;
    setStarterCode(boilerplate);
    setEditorTarget('starter');
    setStatusMsg('Generated clean Starter C# template.');
  };

  const runSingleInput = async (customArg?: string) => {
    const targetInput = customArg !== undefined ? customArg : singleInput;
    if (customArg !== undefined) setSingleInput(customArg);
    const activeCode = editorTarget === 'solution' ? officialSolutionCode : starterCode;

    setRunningSingle(true);
    try {
      const { data } = await api.post<ExecutionResultDto>('/api/Compiler/run', {
        problemId: null,
        code: activeCode,
        customInput: targetInput,
      });
      setSingleResult(data);
      setCompilerErrors(data.errors || []);
      setIdeDockTab(data.errors.length > 0 ? 'errors' : 'output');
    } catch (e: any) {
      setSingleResult({
        compiled: false,
        errors: [],
        stdout: '',
        returnValue: null,
        executionMs: 0,
        runtimeError: e.response?.data?.message || 'Compiler request failed.',
      });
      setIdeDockTab('output');
    } finally {
      setRunningSingle(false);
    }
  };

  const verifyAllTestCases = async () => {
    if (testCases.length === 0) return;
    setVerifyingAll(true);
    setBatchResults([]);
    setCompilerErrors([]);
    const results: CaseCheckResult[] = [];

    try {
      for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        const { data } = await api.post<ExecutionResultDto>('/api/Compiler/run', {
          problemId: null,
          code: officialSolutionCode,
          customInput: tc.inputArgs,
        });

        if (data.errors && data.errors.length > 0) {
          setCompilerErrors(data.errors);
          setIdeDockTab('errors');
          setVerifyingAll(false);
          return;
        }

        const actual = (data.returnValue ?? '').trim();
        const expected = (tc.expectedOutput ?? '').trim();
        const passed = data.compiled && !data.runtimeError && actual === expected;

        results.push({
          index: i,
          input: tc.inputArgs,
          expected,
          actual: data.returnValue ?? 'null',
          passed,
          ms: data.executionMs,
          error: data.runtimeError,
        });
      }

      setBatchResults(results);
      setIdeDockTab('batch');
    } catch (e: any) {
      setStatusMsg(e.response?.data?.message || 'Failed while verifying test cases.');
    } finally {
      setVerifyingAll(false);
    }
  };

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      runSingleInput();
    });
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter, () => {
      verifyAllTestCases();
    });
  };

  const addTestCaseRow = () =>
    setTestCases((prev) => [...prev, { inputArgs: '', expectedOutput: '', isHidden: false }]);

  const removeTestCaseRow = (idx: number) => {
    setTestCases((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
    setBatchResults([]);
  };

  const updateTestCase = (idx: number, field: keyof TestCaseDto, value: string | boolean) => {
    setTestCases((prev) => prev.map((tc, i) => (i === idx ? { ...tc, [field]: value } : tc)));
    setBatchResults([]);
  };

  const publishProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setPublishing(true);
    try {
      const finalTitle = title.trim() || `C# Challenge ${publishDate}`;
      await api.post('/api/Problems', {
        publishDate,
        title: finalTitle,
        difficulty,
        topicTag: topicTag.trim() || 'Arrays & Hashing',
        descriptionMarkdown: descriptionMarkdown.trim() || `Solve ${finalTitle} in C#.`,
        starterCode,
        officialSolutionCode,
        detailedExplanationMarkdown: detailedExplanationMarkdown.trim() || 'Optimal C# solution.',
        timeComplexity,
        spaceComplexity,
        roadmapNodeId: null,
        testCases,
      });
      setStatusMsg(`Published "${finalTitle}" successfully.`);
      setTitle('');
      setDescriptionMarkdown('');
      setDetailedExplanationMarkdown('');
      setBatchResults([]);
      loadMeta();
    } catch (err: any) {
      setStatusMsg(err.response?.data?.message || 'Could not publish problem.');
    } finally {
      setPublishing(false);
    }
  };

  const publishRoadmapNode = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setSavingNode(true);
    try {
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
      setStatusMsg(`Saved roadmap module "${finalNode}".`);
      setNodeTitle('');
      setSummary('');
      setTheoryTitle('');
      setContentMarkdown('');
    } catch (err: any) {
      setStatusMsg(err.response?.data?.message || 'Could not save roadmap module.');
    } finally {
      setSavingNode(false);
    }
  };

  const replyTicket = async (id: number) => {
    const adminReply = replies[id];
    if (!adminReply?.trim()) return;
    await api.put(`/api/Help/${id}/reply`, { adminReply });
    const { data } = await api.get<HelpTicketDto[]>('/api/Help/all');
    setTickets(data);
    setStatusMsg(`Replied to ticket #${id}.`);
  };

  const openTicketCount = tickets.filter((t) => t.status !== 'Answered').length;
  const visibleTickets = tickets.filter((t) => {
    if (ticketFilter === 'Open') return t.status !== 'Answered';
    if (ticketFilter === 'Answered') return t.status === 'Answered';
    return true;
  });

  const passedCount = batchResults.filter((r) => r.passed).length;
  const activeCodeValue = editorTarget === 'solution' ? officialSolutionCode : starterCode;

  const sectionMeta = {
    problems: {
      badge: 'Admin Studio / Problem Builder',
      heading: 'Problem Builder & C# Test Runner',
      subtitle: 'Write challenges, test your C# reference solution against every test case, and publish with confidence.',
    },
    roadmap: {
      badge: 'Admin Studio / Roadmap Builder',
      heading: 'Roadmap Builder',
      subtitle: 'Design structured learning phases, theory chapters, and runnable C# examples.',
    },
    'help-desk': {
      badge: 'Admin Studio / Help Desk',
      heading: 'Student Help Desk',
      subtitle: 'Review code snippets submitted by learners and post clear mentor solutions.',
    },
  }[activeSection];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-gentle-rise">
      {/* Section Header */}
      <div className="surface-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="text-xs font-mono text-amber-800 dark:text-amber-300">
            {sectionMeta.badge}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{sectionMeta.heading}</h1>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-2xl leading-relaxed">
            {sectionMeta.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <Link
            to="/admin/problems"
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              activeSection === 'problems'
                ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                : 'surface-soft hover:opacity-85'
            }`}
          >
            Problem Builder
          </Link>
          <Link
            to="/admin/roadmap"
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              activeSection === 'roadmap'
                ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                : 'surface-soft hover:opacity-85'
            }`}
          >
            Roadmap Builder
          </Link>
          <Link
            to="/admin/help-desk"
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              activeSection === 'help-desk'
                ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                : 'surface-soft hover:opacity-85'
            }`}
          >
            <span>Help Desk</span>
            {openTicketCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-[11px] font-mono">
                {openTicketCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {statusMsg && (
        <div className="surface-card rounded-2xl px-5 py-3.5 text-xs font-mono flex items-center justify-between border-l-4 border-amber-500">
          <span>{statusMsg}</span>
          <button type="button" onClick={() => setStatusMsg(null)} className="opacity-60 hover:opacity-100 cursor-pointer">
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* 1. PROBLEM BUILDER */}
      {activeSection === 'problems' && (
        <div className="space-y-8">
          {/* Quick Blueprints & Preview Bar */}
          <div className="surface-card rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono text-stone-500 dark:text-stone-400 mr-1">
                Blueprints:
              </span>
              {CHALLENGE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="px-3.5 py-1.5 rounded-full surface-soft text-xs font-medium hover:opacity-85 transition-opacity cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPreviewCard((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full surface-soft text-xs font-semibold hover:opacity-85 cursor-pointer w-fit"
            >
              <i className={previewCard ? 'fa-solid fa-pen' : 'fa-solid fa-eye'} aria-hidden="true" />
              <span>{previewCard ? 'Back to Editor' : 'Student Preview'}</span>
            </button>
          </div>

          {previewCard ? (
            <div className="surface-card rounded-3xl p-7 sm:p-9 space-y-5 max-w-4xl mx-auto">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
                <span className="px-3 py-1 rounded-full surface-soft font-semibold">{difficulty}</span>
                <span className="px-3 py-1 rounded-full surface-soft">{topicTag}</span>
                <span className="text-stone-500">{publishDate}</span>
              </div>
              <h2 className="text-2xl font-bold">{title.trim() || `C# Challenge ${publishDate}`}</h2>
              <div className="surface-soft rounded-2xl p-5 text-sm leading-relaxed whitespace-pre-wrap">
                {descriptionMarkdown.trim() || 'Challenge statement preview will appear here.'}
              </div>
              <div className="grid sm:grid-cols-2 gap-4 font-mono text-xs">
                <div className="surface-soft rounded-2xl p-4">Time Complexity: {timeComplexity}</div>
                <div className="surface-soft rounded-2xl p-4">Space Complexity: {spaceComplexity}</div>
              </div>
              <div className="space-y-2.5">
                <div className="text-xs font-mono text-stone-500">
                  Visible Sample Cases ({testCases.filter((t) => !t.isHidden).length})
                </div>
                {testCases
                  .filter((t) => !t.isHidden)
                  .map((tc, idx) => (
                    <div key={idx} className="surface-soft rounded-2xl p-4 font-mono text-xs space-y-1">
                      <div>Input: {tc.inputArgs || '(empty)'}</div>
                      <div>Output: {tc.expectedOutput || '(empty)'}</div>
                    </div>
                  ))}
              </div>
            </div>
          ) : (
            <form onSubmit={publishProblem} className="space-y-8">
              {/* STEP 1: METADATA & STATEMENT */}
              <section className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
                <div className="border-b border-stone-900/10 dark:border-white/10 pb-4">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    1 {'\u2022'} Question Specification
                  </span>
                  <h2 className="text-lg font-bold mt-0.5">Title, Difficulty & Problem Statement</h2>
                </div>

                <div className="grid sm:grid-cols-3 gap-5">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold mb-2">Question Title</label>
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. First Non-Repeating Character"
                      className={fieldCls}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-2">Publish Date</label>
                    <input
                      type="date"
                      value={publishDate}
                      onChange={(e) => setPublishDate(e.target.value)}
                      className={fieldCls}
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold mb-2">Difficulty</label>
                    <div className="grid grid-cols-3 gap-2 surface-soft p-1.5 rounded-2xl">
                      {(['Easy', 'Medium', 'Hard'] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setDifficulty(lvl)}
                          className={`py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                            difficulty === lvl
                              ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                              : 'text-stone-600 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-2">Time Complexity</label>
                      <input
                        value={timeComplexity}
                        onChange={(e) => setTimeComplexity(e.target.value)}
                        className={`${fieldCls} font-mono`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-2">Space Complexity</label>
                      <input
                        value={spaceComplexity}
                        onChange={(e) => setSpaceComplexity(e.target.value)}
                        className={`${fieldCls} font-mono`}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold">Topic Tag</label>
                  <input value={topicTag} onChange={(e) => setTopicTag(e.target.value)} className={fieldCls} />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {QUICK_TOPICS.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTopicTag(t)}
                        className={`px-3 py-1 rounded-full text-xs font-mono transition-colors cursor-pointer ${
                          topicTag === t
                            ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                            : 'surface-soft opacity-80 hover:opacity-100'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-2">Problem Statement</label>
                  <textarea
                    value={descriptionMarkdown}
                    onChange={(e) => setDescriptionMarkdown(e.target.value)}
                    rows={4}
                    placeholder="Explain inputs, expected return format, and edge cases..."
                    className={fieldCls}
                  />
                </div>
              </section>

              {/* STEP 2: FULL-FEATURED C# AUTHORING IDE & TEST RUNNER */}
              <section
                className={
                  expandedIde
                    ? 'fixed inset-3 z-50 surface-card rounded-3xl shadow-2xl flex flex-col overflow-hidden'
                    : 'surface-card rounded-3xl overflow-hidden flex flex-col'
                }
              >
                {/* IDE Top Toolbar */}
                <div className="bg-[#e7dfd1] dark:bg-[#191613] border-b border-stone-900/10 dark:border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3 select-none">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-full surface-card p-1">
                      <button
                        type="button"
                        onClick={() => setEditorTarget('solution')}
                        className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          editorTarget === 'solution'
                            ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                            : 'text-stone-600 dark:text-stone-300'
                        }`}
                      >
                        OfficialSolution.cs
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditorTarget('starter')}
                        className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          editorTarget === 'starter'
                            ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                            : 'text-stone-600 dark:text-stone-300'
                        }`}
                      >
                        StarterTemplate.cs
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={generateStarterFromSolution}
                      title="Create clean starter boilerplate matching your solution imports"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full surface-card text-xs font-medium hover:opacity-85 cursor-pointer"
                    >
                      <i className="fa-solid fa-wand-magic-sparkles text-amber-700 dark:text-amber-300" aria-hidden="true" />
                      <span>Generate Starter</span>
                    </button>

                    {batchResults.length > 0 && (
                      <span
                        className={`text-xs font-mono px-3 py-1 rounded-full font-semibold ${
                          passedCount === batchResults.length
                            ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                            : 'bg-rose-500/15 text-rose-800 dark:text-rose-300'
                        }`}
                      >
                        {passedCount}/{batchResults.length} Cases Passed
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="hidden sm:inline-flex items-center gap-1 surface-card rounded-full px-2.5 py-1 text-xs font-mono">
                      <button
                        type="button"
                        onClick={() => setFontSize((s) => Math.max(12, s - 1))}
                        className="px-1.5 hover:opacity-70 cursor-pointer"
                        title="Decrease font size"
                      >
                        A-
                      </button>
                      <span className="opacity-60">{fontSize}px</span>
                      <button
                        type="button"
                        onClick={() => setFontSize((s) => Math.min(20, s + 1))}
                        className="px-1.5 hover:opacity-70 cursor-pointer"
                        title="Increase font size"
                      >
                        A+
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedIde((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full surface-card text-xs font-medium hover:opacity-85 cursor-pointer"
                      title="Toggle Fullscreen IDE"
                    >
                      <i className={expandedIde ? 'fa-solid fa-compress' : 'fa-solid fa-expand'} aria-hidden="true" />
                      <span>{expandedIde ? 'Exit Fullscreen' : 'Fullscreen'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => runSingleInput()}
                      disabled={runningSingle || verifyingAll}
                      title="Run active editor against custom input (Ctrl+Enter)"
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full surface-card text-xs font-semibold hover:opacity-85 disabled:opacity-50 cursor-pointer"
                    >
                      <i className="fa-solid fa-play" aria-hidden="true" />
                      <span>{runningSingle ? 'Running...' : 'Run Input'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={verifyAllTestCases}
                      disabled={runningSingle || verifyingAll}
                      title="Run OfficialSolution.cs against all test cases (Ctrl+Shift+Enter)"
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    >
                      <i className="fa-solid fa-vial-circle-check" aria-hidden="true" />
                      <span>{verifyingAll ? 'Checking All...' : `Test All Cases (${testCases.length})`}</span>
                    </button>
                  </div>
                </div>

                {/* Tall Monaco C# Editor */}
                <div className={expandedIde ? 'flex-1 min-h-0' : 'h-[430px]'}>
                  <Editor
                    height="100%"
                    defaultLanguage="csharp"
                    theme={isDark ? 'vs-dark' : 'vs'}
                    value={activeCodeValue}
                    onChange={(val) => {
                      const next = val ?? '';
                      if (editorTarget === 'solution') setOfficialSolutionCode(next);
                      else setStarterCode(next);
                      setBatchResults([]);
                    }}
                    onMount={(editor, monaco) => { registerCSharpIntelliSense(monaco); (handleEditorMount as any)(editor, monaco); }}
                    options={{
                      fontSize,
                      minimap: { enabled: false },
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      tabSize: 4,
                      padding: { top: 14 },
                    }}
                  />
                </div>

                {/* Bottom Output, Batch Verification & Diagnostics Dock */}
                <div className="h-60 bg-[#f2ece1] dark:bg-[#0e0c0a] border-t border-stone-900/10 dark:border-white/10 flex flex-col">
                  <div className="h-10 bg-[#e7dfd1] dark:bg-[#191613] border-b border-stone-900/10 dark:border-white/10 px-4 flex items-center justify-between gap-2 text-xs select-none">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setIdeDockTab('batch')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full transition-colors cursor-pointer ${
                          ideDockTab === 'batch'
                            ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                            : 'text-stone-700 dark:text-stone-300 hover:opacity-80'
                        }`}
                      >
                        <i className="fa-solid fa-list-check" aria-hidden="true" />
                        <span>
                          Test Suite Results ({batchResults.length > 0 ? `${passedCount}/${batchResults.length}` : testCases.length})
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIdeDockTab('output')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full transition-colors cursor-pointer ${
                          ideDockTab === 'output'
                            ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                            : 'text-stone-700 dark:text-stone-300 hover:opacity-80'
                        }`}
                      >
                        <i className="fa-solid fa-terminal" aria-hidden="true" />
                        <span>Single Run Output</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIdeDockTab('errors')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full transition-colors cursor-pointer ${
                          ideDockTab === 'errors'
                            ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                            : 'text-stone-700 dark:text-stone-300 hover:opacity-80'
                        }`}
                      >
                        <i className="fa-solid fa-triangle-exclamation" aria-hidden="true" />
                        <span>Errors ({compilerErrors.length})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIdeDockTab('input')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full transition-colors cursor-pointer ${
                          ideDockTab === 'input'
                            ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                            : 'text-stone-700 dark:text-stone-300 hover:opacity-80'
                        }`}
                      >
                        <i className="fa-solid fa-keyboard" aria-hidden="true" />
                        <span>Custom Input</span>
                      </button>
                    </div>

                    <span className="hidden md:inline text-[11px] font-mono text-stone-500">
                      Ctrl+Enter: Run {'\u2022'} Ctrl+Shift+Enter: Test All
                    </span>
                  </div>

                  <div className="flex-1 overflow-auto p-4 font-mono text-xs">
                    {ideDockTab === 'batch' && (
                      <div className="space-y-2.5">
                        {batchResults.length === 0 ? (
                          <div className="text-stone-600 dark:text-stone-400">
                            Click <strong>Test All Cases</strong> to execute <code>OfficialSolution.cs</code> against every test case below.
                          </div>
                        ) : (
                          batchResults.map((res) => (
                            <div
                              key={res.index}
                              className={`p-3 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                                res.passed
                                  ? 'bg-emerald-500/10 border-emerald-600/25 text-emerald-950 dark:text-emerald-200'
                                  : 'bg-rose-500/10 border-rose-600/25 text-rose-950 dark:text-rose-200'
                              }`}
                            >
                              <div className="space-y-0.5">
                                <div className="font-bold">
                                  Case #{res.index + 1}: {res.passed ? 'PASSED' : 'FAILED'} ({res.ms} ms)
                                </div>
                                <div>
                                  Input: <span className="underline">{res.input || '(empty)'}</span> {'\u2022'} Expected:{' '}
                                  <strong>{res.expected}</strong> {'\u2022'} Actual: <strong>{res.actual}</strong>
                                </div>
                                {res.error && <div className="text-rose-700 dark:text-rose-300">{res.error}</div>}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {ideDockTab === 'output' && (
                      <div className="space-y-2.5">
                        {!singleResult ? (
                          <div className="text-stone-600 dark:text-stone-400">
                            Click <strong>Run Input</strong> to test against <code>{singleInput || '(empty)'}</code>.
                          </div>
                        ) : (
                          <>
                            <div className="text-stone-600 dark:text-stone-400">
                              {singleResult.compiled ? 'Build succeeded' : 'Build failed'} {'\u2022'} {singleResult.executionMs} ms
                            </div>
                            {singleResult.runtimeError && (
                              <div className="p-3 bg-rose-500/10 border border-rose-500/25 text-rose-800 dark:text-rose-200 rounded-xl">
                                {singleResult.runtimeError}
                              </div>
                            )}
                            {singleResult.stdout && (
                              <div>
                                <div className="text-stone-500 mb-1">Console Stdout:</div>
                                <pre className="surface-card p-3 rounded-xl whitespace-pre-wrap">{singleResult.stdout}</pre>
                              </div>
                            )}
                            {singleResult.returnValue !== null && (
                              <div>
                                <div className="text-stone-500 mb-1">Return Value:</div>
                                <pre className="surface-card p-3 rounded-xl">{singleResult.returnValue}</pre>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    )}

                    {ideDockTab === 'errors' && (
                      <>
                        {compilerErrors.length === 0 ? (
                          <div className="text-stone-600 dark:text-stone-400">0 Compiler Errors</div>
                        ) : (
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="text-stone-500 border-b border-stone-900/10 dark:border-white/10">
                                <th className="py-1 pr-3">Code</th>
                                <th className="py-1 pr-3">Message</th>
                                <th className="py-1 pr-3">Line</th>
                                <th className="py-1">Col</th>
                              </tr>
                            </thead>
                            <tbody>
                              {compilerErrors.map((err, idx) => (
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

                    {ideDockTab === 'input' && (
                      <div className="space-y-2">
                        <label className="block text-stone-600 dark:text-stone-400">
                          Single Run Input (passed to <code>Solve(string input)</code>):
                        </label>
                        <textarea
                          value={singleInput}
                          onChange={(e) => setSingleInput(e.target.value)}
                          rows={3}
                          className="w-full surface-card rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* STEP 3: TEST CASES & EXPLANATION */}
              <section className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-900/10 dark:border-white/10 pb-4">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-amber-800 dark:text-amber-300">
                      3 {'\u2022'} Grading Suite & Walkthrough
                    </span>
                    <h2 className="text-lg font-bold mt-0.5">Test Cases ({testCases.length})</h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={verifyAllTestCases}
                      disabled={verifyingAll}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 surface-soft rounded-full hover:opacity-85 cursor-pointer"
                    >
                      <i className="fa-solid fa-play" aria-hidden="true" />
                      <span>{verifyingAll ? 'Verifying...' : 'Verify All'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={addTestCaseRow}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] rounded-full hover:opacity-90 cursor-pointer"
                    >
                      <i className="fa-solid fa-plus" aria-hidden="true" />
                      <span>Add Case</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {testCases.map((tc, idx) => {
                    const check = batchResults.find((b) => b.index === idx);
                    return (
                      <div key={idx} className="grid sm:grid-cols-12 gap-3 items-center surface-soft p-4 rounded-2xl">
                        <div className="sm:col-span-4">
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] font-mono text-stone-500">Input #{idx + 1}</label>
                            <button
                              type="button"
                              onClick={() => runSingleInput(tc.inputArgs)}
                              className="text-[11px] font-mono text-amber-800 dark:text-amber-300 hover:underline cursor-pointer"
                            >
                              Run this {'\u2192'}
                            </button>
                          </div>
                          <input
                            value={tc.inputArgs}
                            onChange={(e) => updateTestCase(idx, 'inputArgs', e.target.value)}
                            placeholder="e.g. leetcode"
                            className={`font-mono ${fieldCls}`}
                          />
                        </div>

                        <div className="sm:col-span-4">
                          <label className="block text-[11px] font-mono text-stone-500 mb-1">Expected Output</label>
                          <input
                            value={tc.expectedOutput}
                            onChange={(e) => updateTestCase(idx, 'expectedOutput', e.target.value)}
                            placeholder="e.g. l"
                            className={`font-mono ${fieldCls}`}
                          />
                        </div>

                        <div className="sm:col-span-3 flex items-center justify-between sm:justify-start gap-3 pt-4">
                          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                            <input
                              type="checkbox"
                              checked={tc.isHidden}
                              onChange={(e) => updateTestCase(idx, 'isHidden', e.target.checked)}
                            />
                            <span>Hidden</span>
                          </label>

                          {check && (
                            <span
                              className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full font-bold ${
                                check.passed
                                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                                  : 'bg-rose-500/15 text-rose-800 dark:text-rose-300'
                              }`}
                            >
                              {check.passed ? 'PASS' : 'FAIL'}
                            </span>
                          )}
                        </div>

                        <div className="sm:col-span-1 pt-4 text-right">
                          <button
                            type="button"
                            onClick={() => removeTestCaseRow(idx)}
                            title="Remove test case"
                            className="text-xs text-stone-500 hover:text-rose-600 cursor-pointer p-1.5"
                          >
                            <i className="fa-solid fa-trash" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2">
                  <label className="block text-xs font-semibold mb-2">Walkthrough & Complexity Notes</label>
                  <textarea
                    value={detailedExplanationMarkdown}
                    onChange={(e) => setDetailedExplanationMarkdown(e.target.value)}
                    rows={3}
                    placeholder="Explain the intuition, data structures used, and complexity..."
                    className={fieldCls}
                  />
                </div>
              </section>

              <div className="flex items-center justify-end">
                <button
                  type="submit"
                  disabled={publishing}
                  className="px-8 py-3.5 bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-sm font-semibold rounded-full hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {publishing ? 'Publishing Challenge...' : 'Publish Challenge'}
                </button>
              </div>
            </form>
          )}

          {recentProblems.length > 0 && (
            <section className="surface-card rounded-3xl p-6 sm:p-8 space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-stone-500">
                Recently Published Challenges
              </h2>
              <div className="divide-y divide-stone-900/10 dark:divide-white/10">
                {recentProblems.map((p) => (
                  <div key={p.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold">{p.title}</div>
                      <div className="text-xs font-mono text-stone-500 mt-0.5">
                        {p.topicTag} {'\u2022'} {p.publishDate}
                      </div>
                    </div>
                    <span className="text-xs font-mono px-3 py-1 rounded-full surface-soft">
                      {p.difficulty}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* 2. ROADMAP BUILDER */}
      {activeSection === 'roadmap' && (
        <form onSubmit={publishRoadmapNode} className="space-y-8">
          <section className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="border-b border-stone-900/10 dark:border-white/10 pb-4">
              <span className="text-[11px] font-mono uppercase tracking-wider text-amber-800 dark:text-amber-300">
                Phase & Position
              </span>
              <h2 className="text-lg font-bold mt-0.5">Module Structure</h2>
            </div>

            <div className="grid sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-semibold mb-2">Phase Number</label>
                <input
                  type="number"
                  min={1}
                  value={phaseNumber}
                  onChange={(e) => setPhaseNumber(Number(e.target.value))}
                  className={fieldCls}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-2">Phase Title</label>
                <input value={phaseTitle} onChange={(e) => setPhaseTitle(e.target.value)} className={fieldCls} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-2">Step Order</label>
                <input
                  type="number"
                  min={1}
                  value={orderIndex}
                  onChange={(e) => setOrderIndex(Number(e.target.value))}
                  className={fieldCls}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold mb-2">Topic Title</label>
                <input
                  value={nodeTitle}
                  onChange={(e) => setNodeTitle(e.target.value)}
                  placeholder="e.g. Sliding Window"
                  className={fieldCls}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-2">Theory Chapter Title</label>
                <input
                  value={theoryTitle}
                  onChange={(e) => setTheoryTitle(e.target.value)}
                  placeholder="e.g. Fixed & Variable Windows in C#"
                  className={fieldCls}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-2">Card Summary</label>
              <input
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Brief one-line description shown on the roadmap card"
                className={fieldCls}
              />
            </div>
          </section>

          <section className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="border-b border-stone-900/10 dark:border-white/10 pb-4">
              <span className="text-[11px] font-mono uppercase tracking-wider text-amber-800 dark:text-amber-300">
                Lesson Content
              </span>
              <h2 className="text-lg font-bold mt-0.5">Theory Notes & Runnable C# Example</h2>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-2">Theory Explanation</label>
              <textarea
                value={contentMarkdown}
                onChange={(e) => setContentMarkdown(e.target.value)}
                rows={6}
                placeholder="Write clear notes, time/space rules, and C# idioms..."
                className={fieldCls}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-2">Runnable C# Starter Code</label>
              <textarea
                value={runnableStarterCode}
                onChange={(e) => setRunnableStarterCode(e.target.value)}
                rows={7}
                className={`${fieldCls} font-mono`}
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingNode}
                className="px-8 py-3 bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-sm font-semibold rounded-full hover:opacity-90 cursor-pointer"
              >
                {savingNode ? 'Saving Module...' : 'Save Roadmap Module'}
              </button>
            </div>
          </section>
        </form>
      )}

      {/* 3. HELP DESK */}
      {activeSection === 'help-desk' && (
        <div className="space-y-6">
          <div className="surface-card rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {(['All', 'Open', 'Answered'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setTicketFilter(f)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    ticketFilter === f
                      ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                      : 'surface-soft hover:opacity-85'
                  }`}
                >
                  {f} ({f === 'All' ? tickets.length : f === 'Open' ? openTicketCount : tickets.length - openTicketCount})
                </button>
              ))}
            </div>

            <div className="text-xs font-mono text-stone-500">
              {openTicketCount} awaiting response
            </div>
          </div>

          {visibleTickets.length === 0 ? (
            <div className="surface-card rounded-3xl p-10 text-center space-y-2">
              <i className="fa-solid fa-inbox text-2xl text-stone-500" aria-hidden="true" />
              <div className="text-sm font-semibold">No tickets in this queue</div>
              <p className="text-xs text-stone-600 dark:text-stone-400">
                Student questions will appear here as soon as they are submitted.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {visibleTickets.map((t) => (
                <div key={t.id} className="surface-card rounded-3xl p-6 sm:p-8 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-full surface-soft font-semibold">#{t.id}</span>
                      <span className="font-semibold">{t.userName}</span>
                      <span>{'\u2022'}</span>
                      <span className="px-3 py-1 rounded-full surface-soft">{t.topic}</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold ${
                        t.status === 'Answered'
                          ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                          : 'bg-amber-500/15 text-amber-900 dark:text-amber-200'
                      }`}
                    >
                      <i
                        className={t.status === 'Answered' ? 'fa-solid fa-circle-check' : 'fa-solid fa-clock'}
                        aria-hidden="true"
                      />
                      <span>{t.status}</span>
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-bold text-lg sm:text-xl">{t.questionTitle}</h3>
                    <p className="text-sm text-stone-600 dark:text-stone-300 whitespace-pre-wrap leading-relaxed">
                      {t.problemDescription}
                    </p>
                  </div>

                  {t.userCodeSnippet && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono text-stone-500">
                        <span>Learner C# Code</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(t.userCodeSnippet!);
                            setStatusMsg(`Copied snippet from ticket #${t.id}.`);
                          }}
                          className="hover:underline cursor-pointer"
                        >
                          Copy Code
                        </button>
                      </div>
                      <pre className="surface-soft p-4 rounded-2xl font-mono text-xs overflow-x-auto leading-relaxed">
                        {t.userCodeSnippet}
                      </pre>
                    </div>
                  )}

                  {/* Quick Reply Templates */}
                  <div className="space-y-3 pt-2 border-t border-stone-900/10 dark:border-white/10">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-mono text-stone-500 mr-1">Quick Snippets:</span>
                      {[
                        'Check empty/null string edge cases at the start of Solve().',
                        'Use a Dictionary<TKey, TValue> to reduce lookup from O(n) to O(1).',
                        'Make sure your loop bounds stay within 0..Length - 1.',
                      ].map((hint, hIdx) => (
                        <button
                          key={hIdx}
                          type="button"
                          onClick={() =>
                            setReplies((prev) => ({
                              ...prev,
                              [t.id]: prev[t.id] ? `${prev[t.id]}\n${hint}` : hint,
                            }))
                          }
                          className="px-2.5 py-1 rounded-full surface-soft text-[11px] hover:opacity-85 cursor-pointer"
                        >
                          + {hint.slice(0, 34)}...
                        </button>
                      ))}
                    </div>

                    <textarea
                      value={replies[t.id] ?? t.adminReply ?? ''}
                      onChange={(e) => setReplies((prev) => ({ ...prev, [t.id]: e.target.value }))}
                      rows={3}
                      placeholder="Write a detailed mentor explanation or corrected C# snippet..."
                      className={fieldCls}
                    />

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => replyTicket(t.id)}
                        className="px-6 py-2.5 bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-semibold rounded-full inline-flex items-center gap-2 hover:opacity-90 cursor-pointer"
                      >
                        <i className="fa-solid fa-paper-plane" aria-hidden="true" />
                        <span>{t.status === 'Answered' ? 'Update Reply' : 'Send Reply'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};