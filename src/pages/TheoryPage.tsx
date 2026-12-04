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