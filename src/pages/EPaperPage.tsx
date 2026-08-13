import React from 'react';
import { Newspaper, Article } from '../types';
import { EPaperViewer } from '../components/EPaperViewer';
import { BookOpen, Calendar, MapPin } from 'lucide-react';

interface EPaperPageProps {
  newspaper: Newspaper;
  articles: Article[];
  onSelectArticle: (article: Article) => void;
}

export const EPaperPage: React.FC<EPaperPageProps> = ({
  newspaper,
  articles,
  onSelectArticle
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-4 space-y-4">
      {/* Top Banner Header */}
      <div className="bg-slate-900 text-white p-4 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-600 text-white rounded-lg flex items-center justify-center font-black text-xl">
            ಇ
          </div>
          <div>
            <h2 className="text-xl font-bold font-serif">{newspaper.title} - Interactive Reader</h2>
            <p className="text-xs text-slate-400 flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-amber-400" /> Date: {newspaper.date}
              <span className="text-slate-600">•</span>
              <MapPin className="w-3.5 h-3.5 text-red-400" /> {newspaper.edition}
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-300 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
          Tip: Hover over or tap any article box on the page to open the article.
        </div>
      </div>

      {/* Main Interactive Viewer Component */}
      <EPaperViewer
        newspaper={newspaper}
        articles={articles}
        onSelectArticle={onSelectArticle}
        initialPage={1}
      />
    </div>
  );
};
