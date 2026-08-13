import React, { useState } from 'react';
import { Article, Category } from '../types';
import { Search, ArrowRight } from 'lucide-react';

interface SearchPageProps { articles: Article[]; categories: Category[]; onSelectArticle: (article: Article) => void; }

export const SearchPage: React.FC<SearchPageProps> = ({ articles, categories, onSelectArticle }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDate, setSelectedDate] = useState('');

  const filtered = articles.filter((art) => {
    const matchTerm = !searchTerm || art.headline.toLowerCase().includes(searchTerm.toLowerCase()) ||
      art.fullText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      art.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchCat = selectedCategory === 'all' || art.category.toLowerCase().includes(selectedCategory.toLowerCase());
    const matchDate = !selectedDate || art.date === selectedDate;
    return matchTerm && matchCat && matchDate;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6 bg-white">
      <div className="border border-black p-6 space-y-4">
        <h2 className="text-2xl font-black flex items-center gap-2" style={{fontFamily:"Georgia,serif"}}>
          <Search className="w-6 h-6" /> Search Articles
        </h2>
        <div className="relative">
          <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Type headline, keyword, or Kannada text..."
            className="w-full border border-black p-3 pl-10 text-sm outline-none focus:bg-gray-50" />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}
            className="border border-black px-3 py-1.5 text-xs font-semibold outline-none">
            <option value="all">All Categories</option>
            {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
          <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-black px-3 py-1.5 text-xs font-semibold outline-none" />
          {(searchTerm || selectedCategory !== 'all' || selectedDate) && (
            <button onClick={() => { setSearchTerm(''); setSelectedCategory('all'); setSelectedDate(''); }}
              className="text-xs font-bold underline">Clear</button>
          )}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">{filtered.length} Result(s)</h3>
        {filtered.length === 0 ? (
          <div className="p-12 text-center border border-gray-300 text-gray-500">No Data Found</div>
        ) : (
          <div className="space-y-3">
            {filtered.map((art) => (
              <div key={art.id} onClick={() => onSelectArticle(art)}
                className="border border-gray-300 hover:border-black p-5 cursor-pointer group transition-colors flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="border border-black font-bold px-2 py-0.5 uppercase text-[10px]">{art.category}</span>
                    <span className="text-gray-400 font-mono">Page {art.pageNumber} • {art.date}</span>
                  </div>
                  <h4 className="text-lg font-bold group-hover:underline" style={{fontFamily:"Georgia,serif"}}>{art.headline}</h4>
                  <p className="text-xs text-gray-600 line-clamp-2" style={{fontFamily:"Georgia,serif"}}>{art.fullText}</p>
                </div>
                <button className="bg-black text-white font-bold text-xs px-4 py-2 flex items-center gap-1.5 shrink-0 hover:bg-gray-800 transition-colors">
                  Open <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
