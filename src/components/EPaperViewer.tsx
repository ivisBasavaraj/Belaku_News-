import React, { useState, useRef, useEffect } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize,
  ChevronLeft,
  ChevronRight,
  Eye,
  Layers,
  Sparkles,
  MousePointerClick
} from 'lucide-react';
import { Newspaper, NewspaperPage, Article } from '../types';

interface EPaperViewerProps {
  newspaper: Newspaper;
  articles: Article[];
  onSelectArticle: (article: Article) => void;
  initialPage?: number;
}

export const EPaperViewer: React.FC<EPaperViewerProps> = ({
  newspaper,
  articles,
  onSelectArticle,
  initialPage = 1
}) => {
  const [currentPageNum, setCurrentPageNum] = useState<number>(initialPage);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showHotspots, setShowHotspots] = useState<boolean>(true);
  const [hoveredArticleId, setHoveredArticleId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

  const containerRef = useRef<HTMLDivElement>(null);

  const currentPage: NewspaperPage | undefined = newspaper.pages.find(
    (p) => p.pageNumber === currentPageNum
  ) || newspaper.pages[0];

  const currentPageArticles = articles.filter(
    (a) => a.newspaperId === newspaper.id && a.pageNumber === currentPageNum
  );

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.25, 0.75));
  const handleResetZoom = () => setZoomLevel(1);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement && containerRef.current) {
      containerRef.current.requestFullscreen().catch((err) => console.error(err));
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  return (
    <div
      ref={containerRef}
      className={`bg-slate-900 text-white flex flex-col rounded-xl overflow-hidden shadow-2xl border border-slate-800 ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none h-screen w-screen' : 'min-h-[750px] my-4'
      }`}
    >
      {/* Top Controls Toolbar */}
      <div className="bg-[#0F172A] border-b border-gray-700 px-3 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
        {/* Newspaper Info & Page Counter */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-sm bg-slate-800 hover:bg-slate-700 text-blue-400 font-bold text-xs flex items-center gap-1.5 transition-colors border border-slate-700"
            title="Toggle Thumbnails"
          >
            <Layers className="w-4 h-4" /> Pages
          </button>

          <div className="hidden sm:block border-l stroke-slate-700 h-5"></div>

          <div>
            <span className="font-bold text-sm text-slate-100 font-serif">
              {newspaper.title}
            </span>
            <span className="text-xs text-blue-400 ml-2 font-mono">
              [{newspaper.date}] Page {currentPageNum} of {newspaper.totalPages}
            </span>
          </div>
        </div>

        {/* Page Switcher */}
        <div className="flex items-center space-x-1 bg-slate-900 border border-slate-700 rounded-sm p-1 overflow-x-auto max-w-[200px] sm:max-w-none scroll-hint"
          style={{ scrollbarWidth: 'none' }}
        >
          <button
            disabled={currentPageNum <= 1}
            onClick={() => setCurrentPageNum((p) => Math.max(p - 1, 1))}
            className="p-1.5 rounded-sm hover:bg-slate-800 disabled:opacity-40 text-slate-300"
            title="Previous Page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {newspaper.pages.map((pg) => (
            <button
              key={pg.pageNumber}
              onClick={() => setCurrentPageNum(pg.pageNumber)}
              className={`px-2.5 py-1 text-xs font-bold rounded-sm transition-colors ${
                currentPageNum === pg.pageNumber
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              P{pg.pageNumber}
            </button>
          ))}

          <button
            disabled={currentPageNum >= newspaper.totalPages}
            onClick={() => setCurrentPageNum((p) => Math.min(p + 1, newspaper.totalPages))}
            className="p-1.5 rounded-sm hover:bg-slate-800 disabled:opacity-40 text-slate-300"
            title="Next Page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Zoom & View Options */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowHotspots(!showHotspots)}
            className={`px-2.5 py-1 text-xs font-bold rounded-sm flex items-center gap-1.5 transition-colors ${
              showHotspots
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
            title="Toggle Clickable Hotspots"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {showHotspots ? 'Hotspots ON' : 'Hotspots OFF'}
          </button>

          <div className="flex items-center bg-slate-900 border border-slate-700 rounded-sm">
            <button
              onClick={handleZoomOut}
              className="p-1.5 text-slate-300 hover:bg-slate-800 rounded-l-sm"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono text-blue-300 px-2 font-bold">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={handleZoomIn}
              className="p-1.5 text-slate-300 hover:bg-slate-800"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={handleResetZoom}
              className="p-1.5 text-slate-400 hover:bg-slate-800 rounded-r-sm border-l border-slate-800"
              title="Reset Zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={toggleFullscreen}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-sm border border-slate-700"
            title="Fullscreen Mode"
          >
            <Maximize className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Interactive Stage Area - Design Theme #525659 stage */}
      <div className="flex-1 flex overflow-hidden relative bg-[#525659]">
        {/* Page Thumbnail Sidebar */}
        {sidebarOpen && (
          <aside className="w-48 bg-[#0F172A] border-r border-slate-800 p-3 overflow-y-auto shrink-0 hidden md:block"
            style={{ scrollbarWidth: 'thin', scrollbarColor: '#2563eb #0f172a' }}
          >
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Pages ({newspaper.totalPages})
            </h4>
            <p className="text-[10px] text-blue-400 mb-3 flex items-center gap-1">↕ Scroll to see all pages</p>
            <div className="space-y-3">
              {newspaper.pages.map((p) => (
                <div
                  key={p.id}
                  onClick={() => setCurrentPageNum(p.pageNumber)}
                  className={`cursor-pointer rounded-sm p-1.5 border transition-all ${
                    currentPageNum === p.pageNumber
                      ? 'border-[#2563EB] bg-blue-950/40 ring-2 ring-blue-500/50'
                      : 'border-slate-800 hover:border-slate-700 bg-slate-900'
                  }`}
                >
                  <img
                    src={p.pageImage}
                    alt={`Page ${p.pageNumber}`}
                    className="w-full h-auto rounded-sm border border-slate-800 object-contain"
                  />
                  <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
                    <span className="font-bold">Page {p.pageNumber}</span>
                    <span className="text-[10px] text-blue-400 font-mono">
                      {articles.filter((a) => a.pageNumber === p.pageNumber).length} news
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        )}

        {/* Canvas / Image Display Container */}
        <main className="flex-1 overflow-auto p-4 sm:p-8 flex justify-center items-start select-none relative"
          style={{ scrollbarWidth: 'thin', scrollbarColor: '#2563eb #525659' }}
        >
          <div
            style={{
              transform: `scale(${zoomLevel})`,
              transformOrigin: 'top center',
              transition: 'transform 0.15s ease-out'
            }}
            className="relative shadow-2xl rounded-sm bg-white overflow-hidden max-w-full border border-gray-300"
          >
            {/* Base Newspaper Page Image */}
            {currentPage && (
              <img
                src={currentPage.pageImage}
                alt={`Newspaper Page ${currentPageNum}`}
                className="w-full h-auto block min-w-[300px] max-w-[850px] pointer-events-none"
              />
            )}

            {/* SVG Interactive Hotspot Overlay */}
            {showHotspots && currentPage && (
              <div className="absolute inset-0 w-full h-full pointer-events-auto">
                {currentPageArticles.map((art) => {
                  const isHovered = hoveredArticleId === art.id;
                  const { x, y, width, height } = art.hotspot;
                  return (
                    <div
                      key={art.id}
                      style={{
                        position: 'absolute',
                        left: `${x}%`,
                        top: `${y}%`,
                        width: `${width}%`,
                        height: `${height}%`,
                        boxSizing: 'border-box'
                      }}
                      className={`cursor-pointer transition-all duration-200 ${
                        isHovered
                          ? 'bg-blue-500/25 ring-2 ring-[#2563EB] ring-inset'
                          : 'bg-blue-500/10 hover:bg-blue-500/20 ring-1 ring-blue-400/50 ring-inset hover:ring-[#2563EB]'
                      }`}
                      onMouseEnter={() => setHoveredArticleId(art.id)}
                      onMouseLeave={() => setHoveredArticleId(null)}
                      onClick={() => onSelectArticle(art)}
                    >
                      {isHovered && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="bg-[#2563EB] text-white rounded-full p-1 shadow-lg animate-bounce">
                            <MousePointerClick className="w-4 h-4" />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Hover Tooltip Preview Box */}
            {hoveredArticleId && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[#0F172A]/95 backdrop-blur text-white border border-blue-500/50 px-4 py-2.5 rounded-sm shadow-2xl max-w-md pointer-events-none z-30 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-blue-400 shrink-0 animate-pulse" />
                <div>
                  <p className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">
                    {articles.find((a) => a.id === hoveredArticleId)?.category} • Click to read full article
                  </p>
                  <p className="text-xs font-semibold text-slate-100 line-clamp-1">
                    {articles.find((a) => a.id === hoveredArticleId)?.headline}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Floating AI Status Pill from Design HTML */}
          <div className="absolute bottom-6 right-6 bg-[#2563EB] text-white text-[9px] px-3 py-1.5 font-bold rounded-sm shadow-lg uppercase tracking-wider flex items-center gap-1.5 pointer-events-none z-20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            AI ASSISTANT ACTIVE
          </div>
        </main>
      </div>

      {/* Footer Info Notice */}
      <div className="bg-slate-950 border-t border-slate-800 px-4 py-2 flex items-center justify-between text-xs text-slate-400">
        <span className="flex items-center gap-1 text-slate-400">
          <Eye className="w-3.5 h-3.5 text-amber-400" />
          Click any highlighted article section on the page to open interactive reader mode with OCR text & audio text-to-speech.
        </span>
        <span className="hidden sm:inline-block font-mono text-slate-500">
          Powered by Gemini AI OCR & Layout Detection Engine
        </span>
      </div>
    </div>
  );
};
