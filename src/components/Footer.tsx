import React from 'react';
import { ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';

interface FooterProps { onNavigate: (tab: string) => void; }

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => (
  <footer className="bg-black text-white border-t-2 border-black pt-10 pb-4 text-xs">
    <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
      <div className="space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-white text-black font-black text-xl flex items-center justify-center">ರ</div>
          <div>
            <h3 className="font-bold text-lg tracking-tight" style={{fontFamily:"Georgia,serif"}}>ರಾಯಚೂರು ಬೆಳಕು</h3>
            <p className="text-[10px] uppercase tracking-[0.2em] font-bold opacity-60">Raichuru Belaku E-Paper</p>
          </div>
        </div>
        <p className="text-xs opacity-70 leading-relaxed">AI-Powered Interactive Kannada Daily Digital Newspaper across North Karnataka.</p>
      </div>

      <div>
        <h4 className="font-bold text-xs uppercase tracking-widest mb-3 border-b border-gray-700 pb-1">E-Paper Sections</h4>
        <ul className="space-y-2 opacity-80">
          {[['home','Today'],['epaper',"E-Paper Reader"],['archive','Archives'],['categories','Categories'],['search','Search']].map(([id,label])=>(
            <li key={id}><button onClick={()=>onNavigate(id)} className="hover:underline">{label}</button></li>
          ))}
        </ul>
      </div>

      <div>
        <h4 className="font-bold text-xs uppercase tracking-widest mb-3 border-b border-gray-700 pb-1">Regional Editions</h4>
        <ul className="space-y-2 opacity-70">
          <li>Raichur Main Edition</li><li>Kalaburagi Bureau</li>
          <li>Ballari Bureau</li><li>Bidar & Yadagiri</li><li>Vijayanagara & Koppal</li>
        </ul>
      </div>

      <div className="space-y-2 opacity-80">
        <h4 className="font-bold text-xs uppercase tracking-widest mb-3 border-b border-gray-700 pb-1">Editorial Office</h4>
        <p className="flex items-start gap-2"><MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" /> Near Maremma Temple, Raichur - 584111</p>
        <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 shrink-0" /> Raichurbelaku@gmail.com</p>
        <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 shrink-0" /> +91 9845440429</p>
        <button onClick={()=>onNavigate('admin-login')} className="mt-2 border border-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-white hover:text-black transition-colors">
          <ShieldCheck className="w-3.5 h-3.5" /> Editorial Portal
        </button>
      </div>
    </div>
    <div className="border-t border-gray-700 pt-3 px-4 max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-[10px] opacity-50 uppercase tracking-widest gap-2">
      <span>Raichuru Belaku • Archive: 1,240 Issues • System Live</span>
      <span>© 2026 Raichuru Belaku E-Newspaper</span>
    </div>
  </footer>
);
