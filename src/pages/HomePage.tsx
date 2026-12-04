import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Code2,
  Layers,
  HelpCircle,
  ShieldCheck,
  Calculator,
  Cpu,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../api/client';
import type { ProblemDetailDto, ProblemSummaryDto } from '../types/api';
import { useAuth } from '../context/AuthContext';

const HERO_MACBOOK_IMG =
  'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1500&q=80';
const MACBOOK_CODE_IMG =
  'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=80';
const MATHS_GEOMETRY_IMG =
  'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=1200&q=80';
const MATHS_EQUATIONS_IMG =
  'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=1200&q=80';
const MACBOOK_DESK_IMG =
  'https://images.unsplash.com/photo-1484417894907-623942c8ee29?auto=format&fit=crop&w=1200&q=80';
const MATHS_NOTEBOOK_IMG =
  'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?auto=format&fit=crop&w=1200&q=80';

export const HomePage: React.FC = () => {
  const { user } = useAuth();
  const [today, setToday] = useState<ProblemDetailDto | null>(null);
  const [recent, setRecent] = useState<ProblemSummaryDto[]>([]);

  useEffect(() => {
    api.get<ProblemDetailDto>('/api/Problems/today').then((r) => setToday(r.data)).catch(() => {});
    api.get<ProblemSummaryDto[]>('/api/Problems').then((r) => setRecent(r.data.slice(0, 5))).catch(() => {});
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-14 animate-gentle-rise">
      <section className="grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-5">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.08]">
            Algorithmic thinking, mathematical rigor, and live C# execution.
          </h1>

          <p className="text-sm sm:text-base text-stone-700 dark:text-stone-300 leading-relaxed">
            Practice data structures, asymptotic complexity, and clean C# implementations in one unified environment.
            Inspect problem constraints, test edge cases against visible and hidden suites, study theory chapters, and
            track every solution.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/problems"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs sm:text-sm font-semibold hover:opacity-90 transition-all hover:-translate-y-0.5"
            >
              <Layers className="w-4 h-4" />
              <span>Explore Problems</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/compiler"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full surface-card text-xs sm:text-sm font-semibold hover:opacity-90 transition-all hover:-translate-y-0.5"
            >
              <Code2 className="w-4 h-4" />
              <span>Launch Compiler</span>
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="surface-soft rounded-2xl p-3.5">
              <div className="text-xs font-mono text-stone-500 dark:text-stone-400">Runtime</div>
              <div className="text-sm font-bold font-mono mt-0.5">.NET / Roslyn</div>
            </div>
            <div className="surface-soft rounded-2xl p-3.5">
              <div className="text-xs font-mono text-stone-500 dark:text-stone-400">Analysis</div>
              <div className="text-sm font-bold font-mono mt-0.5">Time & Space</div>
            </div>
            <div className="surface-soft rounded-2xl p-3.5">
              <div className="text-xs font-mono text-stone-500 dark:text-stone-400">Workflow</div>
              <div className="text-sm font-bold font-mono mt-0.5">Theory & Solve</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 surface-card rounded-3xl overflow-hidden">
          <div className="relative aspect-[16/10] w-full bg-stone-900 overflow-hidden">
            <img
              src={HERO_MACBOOK_IMG}
              alt="MacBook on engineering desk"
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>

          <div className="p-5 sm:p-6 space-y-3 border-t border-stone-900/10 dark:border-white/10">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-amber-800 dark:text-amber-300">
                Featured Daily Challenge
              </span>
              {today && (
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full surface-soft font-semibold">
                  {today.difficulty}
                </span>
              )}
            </div>

            <div className="text-lg font-bold">
              {today ? today.title : 'C# Roslyn Compiler Workspace'}
            </div>

            <p className="text-xs text-stone-600 dark:text-stone-300 line-clamp-2 leading-relaxed">
              {today
                ? today.descriptionMarkdown
                : 'Compile and run C# snippets with live diagnostics, stdout capture, and custom input cases.'}
            </p>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs font-mono text-stone-500 dark:text-stone-400">
                {today ? `${today.topicTag} ${'\u2022'} ${today.publishDate}` : 'C# Compiler Ready'}
              </span>
              <Link
                to={today ? `/workspace/${today.slug}` : '/compiler'}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-semibold hover:opacity-90"
              >
                <span>{today ? 'Solve Challenge' : 'Open Compiler'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Built Around Math & Engineering</h2>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-1">
              Formal problem structure paired with hands-on code execution.
            </p>
          </div>
          <Link to="/roadmap" className="text-xs font-semibold hover:underline">
            View learning roadmap {'\u2192'}
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="surface-card rounded-3xl overflow-hidden flex flex-col">
            <div className="h-44 w-full overflow-hidden bg-stone-900">
              <img
                src={MATHS_EQUATIONS_IMG}
                alt="Mathematical formulas and equations on chalkboard"
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
            <div className="p-5 space-y-2 flex-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-amber-800 dark:text-amber-300">
                <Calculator className="w-3.5 h-3.5" />
                <span>Combinatorics & Recurrences</span>
              </div>
              <h3 className="text-base font-bold">Complexity & Bounds</h3>
              <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                Analyze upper and lower bounds, recurrence relations, modular arithmetic, and state transitions before
                writing loops or recursion.
              </p>
            </div>
          </div>

          <div className="surface-card rounded-3xl overflow-hidden flex flex-col">
            <div className="h-44 w-full overflow-hidden bg-stone-900">
              <img
                src={MACBOOK_CODE_IMG}
                alt="MacBook screen displaying code syntax"
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
            <div className="p-5 space-y-2 flex-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-amber-800 dark:text-amber-300">
                <Cpu className="w-3.5 h-3.5" />
                <span>Live Editor & Diagnostics</span>
              </div>
              <h3 className="text-base font-bold">C# Compiler Feedback</h3>
              <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                Edit C# with real-time error diagnostics, click straight to error lines and columns, and verify outputs
                against test suites.
              </p>
            </div>
          </div>

          <div className="surface-card rounded-3xl overflow-hidden flex flex-col">
            <div className="h-44 w-full overflow-hidden bg-stone-900">
              <img
                src={MATHS_GEOMETRY_IMG}
                alt="Geometric math diagrams and notes"
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
            <div className="p-5 space-y-2 flex-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-amber-800 dark:text-amber-300">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Structured Progression</span>
              </div>
              <h3 className="text-base font-bold">Theory to Implementation</h3>
              <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                Pair conceptual theory notes with runnable C# code so every pattern is understood from first
                principles.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid md:grid-cols-2 gap-6">
        <Link to="/compiler" className="group surface-card rounded-3xl overflow-hidden grid sm:grid-cols-12">
          <div className="sm:col-span-5 h-44 sm:h-full overflow-hidden bg-stone-900">
            <img
              src={MACBOOK_DESK_IMG}
              alt="MacBook workspace setup with code"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div className="sm:col-span-7 p-5 flex flex-col justify-between space-y-3">
            <div className="space-y-1.5">
              <div className="text-xs font-mono text-amber-800 dark:text-amber-300">Compiler</div>
              <h3 className="text-lg font-bold">Live C# Execution & Errors</h3>
              <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                Write C# freely, catch errors as you type, inspect stdout, and run custom inputs.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold">
              <span>Go to Compiler</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </Link>

        <Link to="/roadmap" className="group surface-card rounded-3xl overflow-hidden grid sm:grid-cols-12">
          <div className="sm:col-span-5 h-44 sm:h-full overflow-hidden bg-stone-900">
            <img
              src={MATHS_NOTEBOOK_IMG}
              alt="Mathematics notebook and study notes"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div className="sm:col-span-7 p-5 flex flex-col justify-between space-y-3">
            <div className="space-y-1.5">
              <div className="text-xs font-mono text-amber-800 dark:text-amber-300">Curriculum</div>
              <h3 className="text-lg font-bold">Phased DSA & Theory Notes</h3>
              <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                Work through ordered roadmap phases, mark theory lessons complete, and unlock subsequent topics.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold">
              <span>Open Roadmap</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </Link>
      </section>

      <section className="grid sm:grid-cols-3 gap-5">
        <Link to="/problems" className="surface-card rounded-2xl p-5 flex items-center justify-between hover:opacity-90">
          <div className="flex items-center gap-3">
            <Layers className="w-4 h-4 text-amber-800 dark:text-amber-300" />
            <span className="text-sm font-semibold">All Problems</span>
          </div>
          <ArrowRight className="w-4 h-4 text-stone-500" />
        </Link>

        <Link
          to={user ? '/ask-help' : '/login'}
          className="surface-card rounded-2xl p-5 flex items-center justify-between hover:opacity-90"
        >
          <div className="flex items-center gap-3">
            <HelpCircle className="w-4 h-4 text-amber-800 dark:text-amber-300" />
            <span className="text-sm font-semibold">Doubt & Help Desk</span>
          </div>
          <ArrowRight className="w-4 h-4 text-stone-500" />
        </Link>

        <Link
          to={user?.role === 'Admin' ? '/admin' : user ? '/dashboard' : '/register'}
          className="surface-card rounded-2xl p-5 flex items-center justify-between hover:opacity-90"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-4 h-4 text-amber-800 dark:text-amber-300" />
            <span className="text-sm font-semibold">
              {user?.role === 'Admin' ? 'Admin Studio' : user ? 'User Dashboard' : 'Create Account'}
            </span>
          </div>
          <ArrowRight className="w-4 h-4 text-stone-500" />
        </Link>
      </section>

      {recent.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-mono uppercase tracking-wider text-stone-600 dark:text-stone-400">
              Recent Problems
            </h2>
            <Link to="/problems" className="text-xs font-semibold hover:underline">
              Browse directory
            </Link>
          </div>
          <div className="surface-card rounded-3xl divide-y divide-stone-900/10 dark:divide-white/10 overflow-hidden">
            {recent.map((p) => (
              <Link
                key={p.id}
                to={`/workspace/${p.slug}`}
                className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-stone-200/40 dark:hover:bg-white/[0.04] transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{p.title}</div>
                  <div className="text-xs font-mono text-stone-600 dark:text-stone-400">
                    {p.topicTag} {'\u2022'} {p.publishDate}
                  </div>
                </div>
                <span className="text-xs font-mono px-3 py-1 rounded-full surface-soft shrink-0">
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