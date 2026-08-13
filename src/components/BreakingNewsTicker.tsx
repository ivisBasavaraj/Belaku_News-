import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Article } from '../types';

interface BreakingNewsTickerProps { articles: Article[]; onSelectArticle: (article: Article) => void; }

export const BreakingNewsTicker: React.FC<BreakingNewsTickerProps> = ({ articles, onSelectArticle }) => {
  if (!articles || articles.length === 0) return null;
  return (
    <div className="bg-black text-white text-xs py-2 px-4 overflow-hidden flex items-center border-b border-black">
      <div className="font-bold uppercase tracking-widest border border-white px-2.5 py-0.5 text-[11px] shrink-0 mr-4 whitespace-nowrap">
        ● Breaking News
      </div>
      <div className="overflow-hidden w-full">
        <div className="whitespace-nowrap animate-marquee flex items-center space-x-8">
          {articles.slice(0, 8).map((art, idx) => (
            <button key={art.id + idx} onClick={() => onSelectArticle(art)} className="hover:underline flex items-center gap-2">
              <span className="font-semibold">{art.headline}</span>
              <span className="opacity-50 font-mono">[{art.category}]</span>
              <ChevronRight className="w-3.5 h-3.5 opacity-40" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
