import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import type { RoadmapNodeDto } from '../types/api';

export const RoadmapPage: React.FC = () => {
  const [nodes, setNodes] = useState<RoadmapNodeDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhase, setSelectedPhase] = useState<string>('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api
      .get<RoadmapNodeDto[]>('/api/Roadmap')
      .then((res) => setNodes(res.data))
      .catch(() => setNodes([]))
      .finally(() => setLoading(false));
  }, []);

  const phases = useMemo(() => {
    const map = new Map<number, string>();
    nodes.forEach((n) => {
      if (!map.has(n.phaseNumber)) map.set(n.phaseNumber, n.phaseTitle);
    });
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [nodes]);

  const filteredNodes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return nodes.filter((n) => {
      const phaseOk = selectedPhase === 'All' || String(n.phaseNumber) === selectedPhase;
      const queryOk =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.summary.toLowerCase().includes(q) ||
        n.phaseTitle.toLowerCase().includes(q);
      return phaseOk && queryOk;
    });
  }, [nodes, selectedPhase, search]);

  const grouped = useMemo(() => {
    return filteredNodes.reduce<Record<number, { title: string; items: RoadmapNodeDto[] }>>((acc, n) => {
      if (!acc[n.phaseNumber]) acc[n.phaseNumber] = { title: n.phaseTitle, items: [] };
      acc[n.phaseNumber].items.push(n);
      return acc;
    }, {});
  }, [filteredNodes]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="surface-card px-5 py-3.5 rounded-2xl text-xs font-mono flex items-center gap-2">
          <i className="fa-solid fa-spinner fa-spin text-amber-600 dark:text-amber-300" aria-hidden="true" />
          <span>Loading skill tree...</span>
        </div>
      </div>
    );
  }

  const completedTheory = nodes.filter((n) => n.isTheoryRead).length;
  const unlockedCount = nodes.filter((n) => n.isUnlocked).length;
  const totalSolved = nodes.reduce((sum, n) => sum + n.solvedCount, 0);
  const totalProblems = nodes.reduce((sum, n) => sum + n.totalProblems, 0);
  const pct = nodes.length > 0 ? Math.round((completedTheory / nodes.length) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-gentle-rise">
      {/* Hero Progress & Stats */}
      <section className="surface-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full surface-soft text-xs font-mono text-amber-800 dark:text-amber-300">
              <i className="fa-solid fa-route" aria-hidden="true" />
              <span>Structured C# DSA Track</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Roadmap & Theory</h1>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              Master core data structures step by step. Read each chapter, run the C# examples, and unlock the next milestone.
            </p>
          </div>

          <div className="surface-soft rounded-2xl p-5 sm:w-80 space-y-3 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-stone-600 dark:text-stone-400">
                Overall Mastery
              </span>
              <span className="text-xl font-bold font-mono text-amber-800 dark:text-amber-300">{pct}%</span>
            </div>
            <div className="h-2.5 bg-stone-300/70 dark:bg-stone-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#181512] dark:bg-amber-400 rounded-full transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1 text-center font-mono">
              <div className="surface-card rounded-xl py-2 px-1">
                <div className="text-sm font-bold">{completedTheory}/{nodes.length}</div>
                <div className="text-[10px] text-stone-500">Chapters</div>
              </div>
              <div className="surface-card rounded-xl py-2 px-1">
                <div className="text-sm font-bold">{unlockedCount}</div>
                <div className="text-[10px] text-stone-500">Unlocked</div>
              </div>
              <div className="surface-card rounded-xl py-2 px-1">
                <div className="text-sm font-bold">{totalSolved}/{totalProblems}</div>
                <div className="text-[10px] text-stone-500">Solved</div>
              </div>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-4 border-t border-stone-900/10 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedPhase('All')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                selectedPhase === 'All'
                  ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                  : 'surface-soft hover:opacity-85'
              }`}
            >
              All Phases ({phases.length})
            </button>
            {phases.map(([num, pTitle]) => (
              <button
                key={num}
                type="button"
                onClick={() => setSelectedPhase(String(num))}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  selectedPhase === String(num)
                    ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                    : 'surface-soft hover:opacity-85'
                }`}
              >
                Phase {num}: {pTitle}
              </button>
            ))}
          </div>

          <div className="relative sm:w-64">
            <i
              className="fa-solid fa-magnifying-glass text-stone-500 text-xs absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter topics..."
              className="w-full surface-soft rounded-full pl-9 pr-3.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
          </div>
        </div>
      </section>

      {/* Connected Phase Timeline */}
      {Object.keys(grouped).length === 0 ? (
        <div className="surface-card p-10 rounded-3xl text-center space-y-2">
          <i className="fa-solid fa-compass text-2xl text-stone-500" aria-hidden="true" />
          <div className="text-sm font-semibold">No roadmap modules match your filter</div>
          <p className="text-xs text-stone-600 dark:text-stone-400">
            Clear your search or add new phases from Admin Studio.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {Object.entries(grouped).map(([phaseNum, group]) => {
            const phaseDone = group.items.filter((i) => i.isTheoryRead).length;
            return (
              <section key={phaseNum} className="relative pl-6 sm:pl-9 space-y-4">
                {/* Vertical Spine */}
                <div className="absolute left-2.5 sm:left-3.5 top-2 bottom-2 w-0.5 bg-stone-900/15 dark:bg-white/15" />

                {/* Phase Header Node */}
                <div className="relative flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className=" -ml-6 sm:-ml-9 h-6 w-6 sm:h-7 sm:w-7 rounded-full bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-mono font-bold flex items-center justify-center shadow">
                      {phaseNum}
                    </span>
                    <div>
                      <div className="text-[11px] font-mono uppercase tracking-wider text-amber-800 dark:text-amber-300">
                        Phase {phaseNum} {'\u2022'} {phaseDone}/{group.items.length} Completed
                      </div>
                      <h2 className="text-lg sm:text-xl font-bold">{group.title}</h2>
                    </div>
                  </div>
                </div>

                {/* Milestone Cards Grid */}
                <div className="grid md:grid-cols-2 gap-4">
                  {group.items
                    .slice()
                    
                    .map((node, idx) => {
                      const solvePct =
                        node.totalProblems > 0 ? Math.round((node.solvedCount / node.totalProblems) * 100) : node.isTheoryRead ? 100 : 0;

                      return (
                        <div
                          key={node.id}
                          className={`group rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4 transition-all duration-200 ${
                            node.isUnlocked
                              ? 'surface-card hover:-translate-y-0.5'
                              : 'surface-soft opacity-65'
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-3">
                              <div className="space-y-1">
                                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-stone-500 dark:text-stone-400">
                                  <span>Step {String(idx + 1).padStart(2, '0')}</span>
                                  <span>{'\u2022'}</span>
                                  <span>
                                    {node.isTheoryRead
                                      ? 'Completed'
                                      : node.isUnlocked
                                      ? 'In Progress'
                                      : 'Locked'}
                                  </span>
                                </div>
                                <h3 className="font-bold text-lg leading-snug">{node.title}</h3>
                              </div>

                              <span
                                className={`h-8 w-8 rounded-full flex items-center justify-center text-xs shrink-0 ${
                                  node.isTheoryRead
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                    : node.isUnlocked
                                    ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                                    : 'surface-soft text-stone-500'
                                }`}
                              >
                                <i
                                  className={
                                    node.isTheoryRead
                                      ? 'fa-solid fa-check'
                                      : node.isUnlocked
                                      ? 'fa-solid fa-play'
                                      : 'fa-solid fa-lock'
                                  }
                                  aria-hidden="true"
                                />
                              </span>
                            </div>

                            <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                              {node.summary}
                            </p>
                          </div>

                          <div className="space-y-3 pt-3 border-t border-stone-900/10 dark:border-white/10">
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-[11px] font-mono text-stone-600 dark:text-stone-400">
                                <span>
                                  Practice: {node.solvedCount}/{node.totalProblems} solved
                                </span>
                                <span>{solvePct}%</span>
                              </div>
                              <div className="h-1.5 surface-soft rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-emerald-600 dark:bg-amber-400 transition-all duration-300"
                                  style={{ width: `${solvePct}%` }}
                                />
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-2">
                              <Link
                                to="/problems"
                                className="text-xs font-mono text-stone-600 dark:text-stone-400 hover:underline"
                              >
                                Practice problems {'\u2192'}
                              </Link>

                              {node.isUnlocked && node.theorySlug ? (
                                <Link
                                  to={`/theory/${node.theorySlug}`}
                                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] rounded-full text-xs font-semibold hover:opacity-90 transition-opacity"
                                >
                                  <i className="fa-solid fa-book-open" aria-hidden="true" />
                                  <span>{node.isTheoryRead ? 'Review Chapter' : 'Start Chapter'}</span>
                                </Link>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full surface-soft text-xs font-mono text-stone-500">
                                  <i className="fa-solid fa-lock" aria-hidden="true" />
                                  <span>Complete Previous</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};