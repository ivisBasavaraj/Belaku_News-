import React from 'react';
import { Search, ShieldCheck, BookOpen, Layers, MapPin, Menu, X, Calendar } from 'lucide-react';
import { HeaderMasthead } from './HeaderMasthead';

interface HeaderProps {
  currentTab: string;
  onNavigate: (tab: string, param?: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  isAdmin: boolean;
  selectedEdition: string;
  onSelectEdition: (edition: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentTab, onNavigate, isAdmin, selectedEdition, onSelectEdition }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const editions = [
    'Raichur Edition (ರಾಯಚೂರು ಆವೃತ್ತಿ)',
    'Kalaburagi Edition (ಕಲಬುರಗಿ ಆವೃತ್ತಿ)',
    'Ballari Edition (ಬಳ್ಳಾರಿ ಆವೃತ್ತಿ)',
    'Bidar Edition (ಬೀದರ್ ಆವೃತ್ತಿ)'
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b-2 border-black">
      {/* Top bar */}
      <div className="bg-black text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center space-x-4">
            <span className="flex items-center gap-1.5 font-semibold">
              <Calendar className="w-3.5 h-3.5" /> Saturday, August 01, 2026
            </span>
            <span className="hidden sm:inline-block opacity-40">|</span>
            <span className="hidden sm:inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Edition:
              <select value={selectedEdition} onChange={(e) => onSelectEdition(e.target.value)}
                className="bg-black text-white border border-gray-600 rounded px-2 py-0.5 text-xs font-semibold outline-none">
                {editions.map((ed) => <option key={ed} value={ed}>{ed}</option>)}
              </select>
            </span>
          </div>
          <div className="flex items-center space-x-3">
            <button onClick={() => onNavigate('archive')} className="hover:underline flex items-center gap-1 font-medium">
              <Layers className="w-3.5 h-3.5" /> Past Editions
            </button>
            <span className="opacity-40">|</span>
            {isAdmin ? (
              <button onClick={() => onNavigate('admin')} className="border border-white font-bold px-2.5 py-0.5 rounded-sm flex items-center gap-1 text-xs hover:bg-white hover:text-black transition-colors">
                <ShieldCheck className="w-3.5 h-3.5" /> Admin Panel
              </button>
            ) : (
              <button onClick={() => onNavigate('admin-login')} className="hover:underline text-xs font-medium opacity-70">Editor Access</button>
            )}
          </div>
        </div>
      </div>

      {/* Masthead - full width */}
      <div className="w-full">
        <HeaderMasthead onClick={() => onNavigate('home')} />
      </div>

      {/* Controls row */}
      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-2 flex items-center justify-between gap-3">
        <div className="hidden md:flex items-center gap-3">
          <button onClick={() => onNavigate('epaper')}
            className="bg-black text-white font-bold px-4 py-2 text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-gray-800 transition-colors">
            <BookOpen className="w-4 h-4" /> Open E-Paper
          </button>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden ml-auto p-1.5 border border-black">
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Nav */}
      <nav className="border-t border-b border-black bg-white">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          <div className="hidden md:flex">
            {[
              { id: 'home', label: 'Today' },
              { id: 'epaper', label: 'E-Paper' },
              { id: 'archive', label: 'Archives' },
              { id: 'categories', label: 'Categories' },
              { id: 'search', label: 'Search' },
              { id: 'breaking', label: 'Breaking News' },
              { id: 'about', label: 'About' }
            ].map((link) => (
              <button key={link.id} onClick={() => onNavigate(link.id)}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-r border-gray-300 last:border-r-0 transition-colors ${
                  currentTab === link.id ? 'bg-black text-white' : 'text-black hover:bg-gray-100'
                }`}>
                {link.label}
              </button>
            ))}
          </div>
          <button onClick={() => onNavigate('search')} className="hidden md:flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider hover:underline py-2 pl-4 border-l border-gray-300">
            <Search className="w-3.5 h-3.5" /> Search
          </button>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-black px-4 py-3 space-y-1 bg-white">
            {[
              { id: 'home', label: 'Today' }, { id: 'epaper', label: 'E-Paper' },
              { id: 'archive', label: 'Archives' }, { id: 'categories', label: 'Categories' },
              { id: 'search', label: 'Search' }, { id: 'breaking', label: 'Breaking News' },
              { id: 'about', label: 'About' }
            ].map((link) => (
              <button key={link.id} onClick={() => { onNavigate(link.id); setMobileMenuOpen(false); }}
                className={`block w-full text-left px-3 py-2 font-bold text-xs uppercase tracking-wider ${
                  currentTab === link.id ? 'bg-black text-white' : 'text-black hover:bg-gray-100'
                }`}>
                {link.label}
              </button>
            ))}
          </div>
        )}
      </nav>
    </header>
  );
};
