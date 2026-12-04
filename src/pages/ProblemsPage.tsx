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