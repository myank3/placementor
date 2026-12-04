import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Layers, LifeBuoy, Code2, ShieldCheck, ArrowRight } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { HelpTicketDto, ProblemSummaryDto, RoadmapNodeDto } from '../types/api';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [nodes, setNodes] = useState<RoadmapNodeDto[]>([]);
  const [problems, setProblems] = useState<ProblemSummaryDto[]>([]);
  const [tickets, setTickets] = useState<HelpTicketDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<RoadmapNodeDto[]>('/api/Roadmap').then((r) => setNodes(r.data)).catch(() => setNodes([])),
      api.get<ProblemSummaryDto[]>('/api/Problems').then((r) => setProblems(r.data)).catch(() => setProblems([])),
      api.get<HelpTicketDto[]>('/api/Help/my-tickets').then((r) => setTickets(r.data)).catch(() => setTickets([])),
    ]).finally(() => setLoading(false));
  }, []);

  const completedTheory = nodes.filter((n) => n.isTheoryRead).length;
  const pct = nodes.length > 0 ? Math.round((completedTheory / nodes.length) * 100) : 0;
  const openTickets = tickets.filter((t) => t.status !== 'Answered').length;

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="surface-card px-5 py-3.5 rounded-2xl text-xs font-mono">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-gentle-rise">
      <section className="surface-card rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-amber-800 dark:text-amber-300">
            {user?.role === 'Admin' ? 'Admin Account' : 'User Account'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">{user?.name || 'Member'}</h1>
          <p className="text-xs font-mono text-stone-600 dark:text-stone-400 mt-0.5">{user?.email}</p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/workspace"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-semibold hover:opacity-90"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Compiler</span>
          </Link>
          {user?.role === 'Admin' && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full surface-soft text-xs font-semibold hover:opacity-85"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Studio</span>
            </Link>
          )}
        </div>
      </section>

      <section className="grid sm:grid-cols-3 gap-5">
        <div className="surface-card rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-stone-500 dark:text-stone-400">
            <span>Theory Progress</span>
            <Compass className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold font-mono">{pct}%</div>
          <div className="text-xs text-stone-600 dark:text-stone-400">
            {completedTheory} of {nodes.length} topics completed
          </div>
          <Link to="/roadmap" className="inline-flex items-center gap-1 text-xs font-semibold pt-1 hover:underline">
            <span>Open Roadmap</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="surface-card rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-stone-500 dark:text-stone-400">
            <span>Problem Bank</span>
            <Layers className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold font-mono">{problems.length}</div>
          <div className="text-xs text-stone-600 dark:text-stone-400">Available C# challenges</div>
          <Link to="/problems" className="inline-flex items-center gap-1 text-xs font-semibold pt-1 hover:underline">
            <span>Browse Problems</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="surface-card rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-stone-500 dark:text-stone-400">
            <span>Help Tickets</span>
            <LifeBuoy className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold font-mono">{tickets.length}</div>
          <div className="text-xs text-stone-600 dark:text-stone-400">{openTickets} awaiting reply</div>
          <Link to="/ask-help" className="inline-flex items-center gap-1 text-xs font-semibold pt-1 hover:underline">
            <span>Open Help</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      <section className="grid lg:grid-cols-2 gap-6">
        <div className="surface-card rounded-3xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
              Latest Problems
            </h2>
            <Link to="/problems" className="text-xs font-semibold hover:underline">All</Link>
          </div>
          <div className="divide-y divide-stone-900/10 dark:divide-white/10">
            {problems.slice(0, 4).map((p) => (
              <Link
                key={p.id}
                to={`/workspace/${p.slug}`}
                className="py-3 flex items-center justify-between gap-3 hover:opacity-80"
              >
                <span className="text-sm font-semibold truncate">{p.title}</span>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full surface-soft shrink-0">
                  {p.difficulty}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="surface-card rounded-3xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
              Recent Tickets
            </h2>
            <Link to="/ask-help" className="text-xs font-semibold hover:underline">New</Link>
          </div>
          {tickets.length === 0 ? (
            <p className="text-xs text-stone-600 dark:text-stone-400 py-4">No help tickets submitted yet.</p>
          ) : (
            <div className="divide-y divide-stone-900/10 dark:divide-white/10">
              {tickets.slice(0, 4).map((t) => (
                <div key={t.id} className="py-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold truncate">{t.questionTitle}</span>
                    <span className="text-xs font-mono px-2.5 py-0.5 rounded-full surface-soft shrink-0">
                      {t.status}
                    </span>
                  </div>
                  {t.adminReply && (
                    <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-1">{t.adminReply}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};