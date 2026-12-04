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