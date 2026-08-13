import React from 'react';
import { Newspaper, Article, Category, Advertisement } from '../types';
import { EPaperViewer } from '../components/EPaperViewer';
import { BookOpen, Calendar, Layers, ArrowRight, TrendingUp, MapPin } from 'lucide-react';

interface HomePageProps {
  newspaper: Newspaper;
  articles: Article[];
  categories: Category[];
  advertisements: Advertisement[];
  onSelectArticle: (article: Article) => void;
  onNavigate: (tab: string, param?: string) => void;
  onSelectCategory: (catName: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ newspaper, articles, categories, onSelectArticle, onNavigate, onSelectCategory }) => {
  const leadStory = articles[0];
  const secondaryStories = articles.slice(1, 7);

  return (
    <div className="space-y-8 pb-12 bg-white">
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 pt-4">
        <div className="border border-black p-6 bg-white">
          <div className="flex flex-col md:flex-row items-start justify-between gap-4 mb-4">
            <div>
              <div className="inline-block border border-black text-black font-bold text-xs px-3 py-1 uppercase tracking-wider mb-2">
                Today's Edition
              </div>
              <h2 className="text-3xl font-black" style={{fontFamily:"Georgia,serif"}}>{newspaper.title}</h2>
              <p className="text-xs text-gray-600 mt-1 flex flex-wrap items-center gap-2">
                <Calendar className="w-3.5 h-3.5" /> {newspaper.date}
                <span className="text-gray-400">•</span> Issue No: {newspaper.issue}
                <span className="text-gray-400">•</span> {newspaper.totalPages} Pages
              </p>
            </div>
            <button onClick={() => onNavigate('epaper')}
              className="bg-black text-white font-bold px-5 py-2.5 flex items-center gap-2 text-xs uppercase tracking-wider hover:bg-gray-800 transition-colors shrink-0">
              <BookOpen className="w-4 h-4" /> Launch E-Paper Reader
            </button>
          </div>
          <EPaperViewer newspaper={newspaper} articles={articles} onSelectArticle={onSelectArticle} initialPage={1} />
        </div>
      </section>

      {/* Headlines Grid */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between border-b-2 border-black pb-2 mb-6">
          <h3 className="text-xl font-black flex items-center gap-2" style={{fontFamily:"Georgia,serif"}}>
            <TrendingUp className="w-5 h-5" /> Today's Front Page Headlines
          </h3>
          <button onClick={() => onNavigate('search')} className="text-xs font-bold uppercase tracking-wider hover:underline flex items-center gap-1">
            View All <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {leadStory && (
            <div onClick={() => onSelectArticle(leadStory)}
              className="lg:col-span-2 border border-black p-6 cursor-pointer hover:bg-gray-50 transition-colors group">
              <div className="flex items-center justify-between mb-3">
                <span className="border border-black text-black font-bold text-[10px] px-2 py-0.5 uppercase tracking-wider">
                  {leadStory.category}
                </span>
                <span className="text-xs text-gray-500 font-mono">Page {leadStory.pageNumber}</span>
              </div>
              <h2 className="text-2xl font-black group-hover:underline leading-tight mb-3" style={{fontFamily:"Georgia,serif"}}>
                {leadStory.headline}
              </h2>
              {leadStory.subheadline && (
                <h4 className="text-base font-semibold text-gray-700 mb-4 border-l-4 border-black pl-3" style={{fontFamily:"Georgia,serif"}}>
                  {leadStory.subheadline}
                </h4>
              )}
              <p className="text-gray-800 text-sm line-clamp-4 leading-relaxed mb-4" style={{fontFamily:"Georgia,serif"}}>
                {leadStory.fullText}
              </p>
              <div className="pt-3 border-t border-gray-300 flex items-center justify-between text-xs text-gray-500">
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {leadStory.location || 'Raichur'}</span>
                <span className="font-bold group-hover:underline flex items-center gap-1 uppercase tracking-wider">
                  Read Full Article <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest border-b border-gray-300 pb-2">Top Highlights</h4>
            {secondaryStories.map((art) => (
              <div key={art.id} onClick={() => onSelectArticle(art)}
                className="p-3 border border-gray-300 hover:border-black cursor-pointer group transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">{art.category}</span>
                  <span className="text-[10px] text-gray-400 font-mono">P{art.pageNumber}</span>
                </div>
                <h5 className="font-bold text-sm group-hover:underline line-clamp-2" style={{fontFamily:"Georgia,serif"}}>
                  {art.headline}
                </h5>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="border border-black p-5 bg-white">
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Browse Categories</h4>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button key={cat.id} onClick={() => { onSelectCategory(cat.name); onNavigate('categories'); }}
                className="px-3 py-1.5 border border-black text-xs font-bold uppercase tracking-wider hover:bg-black hover:text-white transition-colors">
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Archive Banner */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-black text-white p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Layers className="w-8 h-8 shrink-0" />
            <div>
              <h4 className="text-lg font-bold" style={{fontFamily:"Georgia,serif"}}>Looking for previous editions?</h4>
              <p className="text-xs text-gray-400 mt-0.5">Browse our complete digital archive by date, month, and edition.</p>
            </div>
          </div>
          <button onClick={() => onNavigate('archive')}
            className="border border-white text-white font-bold px-5 py-2 text-xs uppercase tracking-wider hover:bg-white hover:text-black transition-colors shrink-0">
            Explore Archive
          </button>
        </div>
      </section>
    </div>
  );
};
