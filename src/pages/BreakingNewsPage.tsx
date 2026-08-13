import React from 'react';
import { Article } from '../types';
import { Clock, MapPin, ArrowRight } from 'lucide-react';

interface BreakingNewsPageProps { articles: Article[]; onSelectArticle: (article: Article) => void; }

export const BreakingNewsPage: React.FC<BreakingNewsPageProps> = ({ articles, onSelectArticle }) => (
  <div className="max-w-7xl mx-auto px-4 py-6 space-y-6 bg-white">
    <div className="border-b-2 border-black pb-3">
      <h2 className="text-3xl font-black" style={{fontFamily:"Georgia,serif"}}>Breaking & Latest News</h2>
      <p className="text-xs text-gray-500 mt-1">Real-time updates from today's Raichuru Belaku edition.</p>
    </div>

    <div className="space-y-3">
      {articles.map((art) => (
        <div key={art.id} onClick={() => onSelectArticle(art)}
          className="border border-gray-300 hover:border-black p-5 cursor-pointer group transition-colors flex flex-col md:flex-row justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-2 text-xs">
              <span className="bg-black text-white font-bold px-2 py-0.5 uppercase text-[10px]">{art.category}</span>
              <span className="text-gray-400 flex items-center gap-1"><Clock className="w-3 h-3" /> {art.date}</span>
              <span className="text-gray-400 flex items-center gap-1"><MapPin className="w-3 h-3" /> {art.location || 'Raichur'}</span>
            </div>
            <h3 className="text-xl font-bold group-hover:underline" style={{fontFamily:"Georgia,serif"}}>{art.headline}</h3>
            <p className="text-xs text-gray-600 line-clamp-2" style={{fontFamily:"Georgia,serif"}}>{art.summary || art.fullText}</p>
          </div>
          <div className="shrink-0 flex md:flex-col justify-between items-end border-t md:border-t-0 md:border-l border-gray-200 pt-3 md:pt-0 md:pl-4">
            <span className="text-xs font-mono text-gray-400">Page {art.pageNumber}</span>
            <button className="bg-black text-white font-bold text-xs px-3 py-2 flex items-center gap-1 hover:bg-gray-800 transition-colors">
              Read <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
);
