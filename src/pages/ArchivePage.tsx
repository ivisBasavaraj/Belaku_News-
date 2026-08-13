import React, { useState } from 'react';
import { Newspaper } from '../types';
import { BookOpen, Layers, Search } from 'lucide-react';

interface ArchivePageProps { newspapers: Newspaper[]; onSelectNewspaper: (np: Newspaper) => void; onNavigate: (tab: string) => void; }

export const ArchivePage: React.FC<ArchivePageProps> = ({ newspapers, onSelectNewspaper, onNavigate }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = newspapers.filter((np) =>
    np.title.toLowerCase().includes(searchTerm.toLowerCase()) || np.date.includes(searchTerm)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6 bg-white">
      <div className="border border-black p-6">
        <div className="flex items-center gap-3 mb-4">
          <Layers className="w-6 h-6" />
          <div>
            <h2 className="text-2xl font-black" style={{fontFamily:"Georgia,serif"}}>E-Newspaper Archive</h2>
            <p className="text-xs text-gray-500">Browse past digital editions of Raichuru Belaku.</p>
          </div>
        </div>
        <div className="relative max-w-sm">
          <input type="text" placeholder="Search by date or title..." value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border border-black p-2.5 pl-9 text-sm outline-none focus:bg-gray-50" />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((np) => (
          <div key={np.id} onClick={() => { onSelectNewspaper(np); onNavigate('epaper'); }}
            className="border border-gray-300 hover:border-black cursor-pointer group transition-colors overflow-hidden">
            <div className="bg-gray-100 border-b border-gray-300 p-3">
              <img src={np.coverImage} alt={np.title}
                className="w-full h-56 object-cover object-top border border-gray-300 group-hover:opacity-90 transition-opacity" />
            </div>
            <div className="p-4">
              <p className="text-xs text-gray-500 font-mono mb-1">{np.date} • Issue {np.issue} • {np.totalPages} Pages</p>
              <h3 className="font-bold text-base group-hover:underline" style={{fontFamily:"Georgia,serif"}}>{np.title}</h3>
              <p className="text-xs text-gray-500 mt-0.5">{np.edition}</p>
              <button className="mt-3 w-full bg-black text-white font-bold py-2 text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-gray-800 transition-colors">
                <BookOpen className="w-4 h-4" /> Read Edition
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
