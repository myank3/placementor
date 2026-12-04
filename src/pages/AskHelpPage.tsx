import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import type { HelpTicketDto } from '../types/api';

const HELP_TOPICS = [
  'Arrays & Hashing',
  'Two Pointers',
  'Sliding Window',
  'Stack & Queue',
  'Binary Search',
  'Trees & Graphs',
  'Dynamic Programming',
  'C# Syntax & LINQ',
];

const inputCls =
  'w-full surface-soft rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-shadow';

export const AskHelpPage: React.FC = () => {
  const [tickets, setTickets] = useState<HelpTicketDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [topic, setTopic] = useState('Arrays & Hashing');
  const [questionTitle, setQuestionTitle] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [userCodeSnippet, setUserCodeSnippet] = useState('');
  const [showCodeBox, setShowCodeBox] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [filter, setFilter] = useState<'All' | 'Open' | 'Answered'>('All');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const loadTickets = () => {
    api
      .get<HelpTicketDto[]>('/api/Help/my-tickets')
      .then((r) => setTickets(r.data))
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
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
      setShowCodeBox(false);
      setFeedback('Question submitted. A mentor reply will appear here once answered.');
      loadTickets();
    } catch (err: any) {
      setFeedback(err.response?.data?.message || 'Could not submit question.');
    } finally {
      setSubmitting(false);
    }
  };

  const copySnippet = (id: number, code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  const openCount = tickets.filter((t) => t.status !== 'Answered').length;
  const answeredCount = tickets.filter((t) => t.status === 'Answered').length;

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      const statusOk =
        filter === 'All' ||
        (filter === 'Answered' ? t.status === 'Answered' : t.status !== 'Answered');
      const queryOk =
        !q ||
        t.questionTitle.toLowerCase().includes(q) ||
        t.topic.toLowerCase().includes(q) ||
        t.problemDescription.toLowerCase().includes(q);
      return statusOk && queryOk;
    });
  }, [tickets, filter, search]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-gentle-rise">
      {/* Header Banner */}
      <section className="surface-card rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-amber-800 dark:text-amber-300">
            <i className="fa-solid fa-life-ring" aria-hidden="true" />
            <span>Learner Doubt Desk</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Ask a Question</h1>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
            Stuck on a time-complexity bottleneck, failing edge case, or C# syntax error? Share your question and code snippet below.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center font-mono shrink-0">
          <div className="surface-soft rounded-2xl px-4 py-3">
            <div className="text-lg font-bold">{tickets.length}</div>
            <div className="text-[11px] text-stone-500">Total</div>
          </div>
          <div className="surface-soft rounded-2xl px-4 py-3">
            <div className="text-lg font-bold text-amber-800 dark:text-amber-300">{openCount}</div>
            <div className="text-[11px] text-stone-500">Open</div>
          </div>
          <div className="surface-soft rounded-2xl px-4 py-3">
            <div className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{answeredCount}</div>
            <div className="text-[11px] text-stone-500">Answered</div>
          </div>
        </div>
      </section>

      {feedback && (
        <div className="surface-card rounded-2xl px-5 py-3.5 text-xs font-mono flex items-center justify-between border-l-4 border-amber-500">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} className="opacity-60 hover:opacity-100 cursor-pointer">
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left: New Question Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-5 surface-card rounded-3xl p-6 sm:p-7 space-y-5">
          <div className="border-b border-stone-900/10 dark:border-white/10 pb-3.5">
            <h2 className="text-lg font-bold">New Support Ticket</h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Pick a topic and describe what you tried.
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold">Topic</label>
            <input value={topic} onChange={(e) => setTopic(e.target.value)} required className={inputCls} />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {HELP_TOPICS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTopic(item)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
                    topic === item
                      ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                      : 'surface-soft opacity-80 hover:opacity-100'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Question Summary</label>
            <input
              value={questionTitle}
              onChange={(e) => setQuestionTitle(e.target.value)}
              placeholder="e.g. Why does my sliding window miss the last element?"
              required
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Details & Expected Behavior</label>
            <textarea
              value={problemDescription}
              onChange={(e) => setProblemDescription(e.target.value)}
              placeholder="Explain the input, what your code outputs, and where it gets stuck..."
              required
              rows={4}
              className={inputCls}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowCodeBox((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:underline cursor-pointer"
              >
                <i className={showCodeBox ? 'fa-solid fa-minus' : 'fa-solid fa-code'} aria-hidden="true" />
                <span>{showCodeBox ? 'Hide C# Snippet' : 'Attach C# Code Snippet'}</span>
              </button>

              <Link to="/compiler" className="text-[11px] font-mono text-stone-500 hover:underline">
                Test in Compiler {'\u2192'}
              </Link>
            </div>

            {showCodeBox && (
              <textarea
                value={userCodeSnippet}
                onChange={(e) => setUserCodeSnippet(e.target.value)}
                placeholder="Paste your C# solution here..."
                rows={6}
                className={`${inputCls} font-mono text-xs`}
              />
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-semibold rounded-full inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <i className="fa-solid fa-paper-plane" aria-hidden="true" />
            <span>{submitting ? 'Submitting...' : 'Post Question'}</span>
          </button>
        </form>

        {/* Right: Ticket History & Mentor Replies */}
        <div className="lg:col-span-7 space-y-5">
          <div className="surface-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex gap-1.5">
              {(['All', 'Open', 'Answered'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    filter === tab
                      ? 'bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512]'
                      : 'surface-soft hover:opacity-85'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="relative sm:w-56">
              <i
                className="fa-solid fa-magnifying-glass text-stone-500 text-xs absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search my tickets..."
                className="w-full surface-soft rounded-full pl-9 pr-3.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              />
            </div>
          </div>

          {loading ? (
            <div className="surface-card p-8 rounded-3xl text-xs font-mono text-center">
              Loading your tickets...
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="surface-card p-10 rounded-3xl text-center space-y-2">
              <i className="fa-solid fa-comments text-2xl text-stone-500" aria-hidden="true" />
              <div className="text-sm font-semibold">No questions in this view</div>
              <p className="text-xs text-stone-600 dark:text-stone-400">
                Submit a question on the left to get help with any C# problem or concept.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTickets.map((t) => (
                <article key={t.id} className="surface-card rounded-3xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <span className="px-3 py-1 rounded-full surface-soft">{t.topic}</span>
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

                  <div className="space-y-1.5">
                    <h3 className="font-bold text-base sm:text-lg leading-snug">{t.questionTitle}</h3>
                    <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 whitespace-pre-wrap leading-relaxed">
                      {t.problemDescription}
                    </p>
                  </div>

                  {t.userCodeSnippet && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono text-stone-500">
                        <span>Attached C# Code</span>
                        <button
                          type="button"
                          onClick={() => copySnippet(t.id, t.userCodeSnippet!)}
                          className="hover:underline cursor-pointer"
                        >
                          {copiedId === t.id ? 'Copied' : 'Copy snippet'}
                        </button>
                      </div>
                      <pre className="surface-soft p-3.5 rounded-2xl font-mono text-xs overflow-x-auto leading-relaxed">
                        {t.userCodeSnippet}
                      </pre>
                    </div>
                  )}

                  {t.adminReply ? (
                    <div className="surface-soft border-l-4 border-emerald-600 dark:border-amber-400 p-4 rounded-2xl space-y-1.5">
                      <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-800 dark:text-amber-300">
                        <i className="fa-solid fa-user-check" aria-hidden="true" />
                        <span>Mentor Answer</span>
                      </div>
                      <div className="text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">{t.adminReply}</div>
                    </div>
                  ) : (
                    <div className="text-[11px] font-mono text-stone-500 pt-1">
                      Awaiting mentor review...
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};