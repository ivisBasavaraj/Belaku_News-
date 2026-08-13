import React, { useState } from 'react';
import { Category, Article } from '../types';
import { ArrowRight } from 'lucide-react';

interface CategoriesPageProps { categories: Category[]; articles: Article[]; selectedCategoryName?: string; onSelectArticle: (article: Article) => void; }

export const CategoriesPage: React.FC<CategoriesPageProps> = ({ categories, articles, selectedCategoryName, onSelectArticle }) => {
  const [activeCategory, setActiveCategory] = useState(selectedCategoryName || categories[0]?.name || '');

  const filtered = articles.filter((a) =>
    a.category.toLowerCase().includes(activeCategory.toLowerCase()) ||
    activeCategory.toLowerCase().includes(a.category.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6 bg-white">
      <div className="border border-black p-5">
        <h2 className="text-2xl font-black mb-4" style={{fontFamily:"Georgia,serif"}}>News Categories</h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const count = articles.filter((a) => a.category.toLowerCase().includes(cat.name.toLowerCase())).length;
            const isActive = activeCategory === cat.name;
            return (
              <button key={cat.id} onClick={() => setActiveCategory(cat.name)}
                className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider border transition-colors ${
                  isActive ? 'bg-black text-white border-black' : 'border-black text-black hover:bg-gray-100'
                }`}>
                {cat.name} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold mb-4 border-l-4 border-black pl-3" style={{fontFamily:"Georgia,serif"}}>
          "{activeCategory}" — {filtered.length} Articles
        </h3>
        {filtered.length === 0 ? (
          <div className="p-8 text-center border border-gray-300 text-gray-500">No articles in this category.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((art) => (
              <div key={art.id} onClick={() => onSelectArticle(art)}
                className="border border-gray-300 hover:border-black p-4 cursor-pointer group transition-colors">
                <div className="flex items-center justify-between text-xs text-gray-400 font-mono mb-2">
                  <span className="font-bold text-black uppercase text-[10px]">{art.category}</span>
                  <span>Page {art.pageNumber}</span>
                </div>
                <h4 className="font-bold text-base group-hover:underline leading-snug mb-2" style={{fontFamily:"Georgia,serif"}}>{art.headline}</h4>
                <p className="text-xs text-gray-600 line-clamp-3 mb-3" style={{fontFamily:"Georgia,serif"}}>{art.summary || art.fullText}</p>
                <div className="pt-2 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
                  <span>{art.date}</span>
                  <span className="font-bold group-hover:underline flex items-center gap-1">Read <ArrowRight className="w-3 h-3" /></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
