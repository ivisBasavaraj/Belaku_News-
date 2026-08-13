import React from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';
import { Advertisement } from '../types';

interface AdBannerProps {
  ad?: Advertisement;
  position?: 'header' | 'sidebar_top' | 'sidebar_bottom' | 'article_inline' | 'footer';
  onAdClick?: (adId: string) => void;
}

export const AdBanner: React.FC<AdBannerProps> = ({ ad, position = 'header', onAdClick }) => {
  if (!ad || !ad.active) {
    // Render high quality local sponsor placeholder
    return (
      <div className="w-full bg-gradient-to-r from-slate-100 to-amber-50 dark:from-slate-900 dark:to-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl p-3 my-3 text-center flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs">
            AD
          </div>
          <div className="text-left">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Karnataka State Bank • Agriculture Loans & Gold Loans
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Low interest rates for Raichur & Hyderabad-Karnataka farmers.
            </p>
          </div>
        </div>
        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded">
          Sponsored Slot
        </span>
      </div>
    );
  }

  const handleClick = () => {
    if (onAdClick) onAdClick(ad.id);
    if (ad.targetUrl && ad.targetUrl !== '#') {
      window.open(ad.targetUrl, '_blank');
    }
  };

  return (
    <div
      onClick={handleClick}
      className="w-full cursor-pointer group my-3 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 text-white relative shadow hover:shadow-lg transition-all"
    >
      <img
        src={ad.imageUrl}
        alt={ad.title}
        className="w-full h-28 object-cover group-hover:scale-105 transition-transform duration-300 opacity-90 group-hover:opacity-100"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent p-3 flex flex-col justify-end">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold bg-amber-500 text-slate-950 px-2 py-0.5 rounded tracking-wider uppercase flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Sponsored
          </span>
          <ExternalLink className="w-3.5 h-3.5 text-white/80 group-hover:text-white" />
        </div>
        <h5 className="font-bold text-sm text-white line-clamp-1 mt-1 group-hover:text-amber-300 transition-colors">
          {ad.title}
        </h5>
      </div>
    </div>
  );
};
