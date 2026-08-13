import React, { useState, useEffect } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  Printer,
  Share2,
  Copy,
  Check,
  Languages,
  Sparkles,
  Bookmark,
  MapPin,
  Calendar,
  User,
  Tag,
  ArrowRight,
  Maximize2,
  FileText,
  Image as ImageIcon,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Article, Newspaper } from '../types';
import { ArticleImageClipping } from './ArticleImageClipping';
import { SEED_NEWSPAPER } from '../data/seedData';

interface ArticleModalProps {
  article: Article | null;
  onClose: () => void;
  onSelectRelatedArticle?: (article: Article) => void;
  relatedArticles?: Article[];
  newspaper?: Newspaper | null;
  newspapers?: Newspaper[];
}

export const ArticleModal: React.FC<ArticleModalProps> = ({
  article,
  onClose,
  onSelectRelatedArticle,
  relatedArticles = [],
  newspaper,
  newspapers = []
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [bookmarked, setBookmarked] = useState<boolean>(() => {
    if (!article) return false;
    try {
      const saved = JSON.parse(localStorage.getItem('savedArticles') || '[]');
      return saved.includes(article.id);
    } catch { return false; }
  });
  const [activeTab, setActiveTab] = useState<'clipping' | 'summary' | 'ocr'>('clipping');
  const [showFullText, setShowFullText] = useState<boolean>(false);

  useEffect(() => {
    // Reset TTS state when article changes
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setShowFullText(false);
    if (article) {
      try {
        const saved = JSON.parse(localStorage.getItem('savedArticles') || '[]');
        setBookmarked(saved.includes(article.id));
      } catch { setBookmarked(false); }
    }
  }, [article]);

  const handleToggleBookmark = () => {
    if (!article) return;
    try {
      const saved: string[] = JSON.parse(localStorage.getItem('savedArticles') || '[]');
      const next = bookmarked
        ? saved.filter((id) => id !== article.id)
        : [...saved, article.id];
      localStorage.setItem('savedArticles', JSON.stringify(next));
      setBookmarked(!bookmarked);
    } catch { setBookmarked(!bookmarked); }
  };

  if (!article) return null;

  // Determine Page Image for Cropping
  let pageImage = '';
  if (newspaper && newspaper.pages) {
    const page = newspaper.pages.find((p) => p.pageNumber === article.pageNumber);
    if (page) pageImage = page.pageImage;
  }
  if (!pageImage && newspapers.length > 0) {
    for (const np of newspapers) {
      const page = np.pages?.find((p) => p.pageNumber === article.pageNumber);
      if (page) {
        pageImage = page.pageImage;
        break;
      }
    }
  }
  if (!pageImage && SEED_NEWSPAPER && SEED_NEWSPAPER.pages) {
    const page = SEED_NEWSPAPER.pages.find((p) => p.pageNumber === article.pageNumber);
    if (page) pageImage = page.pageImage;
  }

  const handleToggleSpeech = () => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported on this browser.');
      return;
    }

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    } else {
      window.speechSynthesis.cancel();
      const textToRead = `${article.headline}. ${article.fullText}`;
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.lang = 'kn-IN'; // Kannada language speech
      utterance.rate = 0.95;

      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);

      window.speechSynthesis.speak(utterance);
      setIsPlayingAudio(true);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(`*${article.headline}*\n\nRead article snippet on Raichuru Belaku E-Paper:\n${window.location.href}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const fontClasses = {
    normal: 'text-base sm:text-lg leading-relaxed',
    large: 'text-lg sm:text-xl leading-relaxed',
    xlarge: 'text-xl sm:text-2xl leading-loose'
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white dark:bg-black border border-black dark:border-white rounded-sm shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden text-black dark:text-white">
        {/* Modal Header */}
        <div className="bg-black dark:bg-white text-white dark:text-black px-6 py-3 border-b border-black dark:border-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <span className="border border-white dark:border-black text-white dark:text-black font-bold text-xs px-2.5 py-1 rounded-sm uppercase tracking-wider">
              {article.category}
            </span>
            <span className="text-xs font-semibold opacity-70">
              • Page {article.pageNumber} ({article.newspaperTitle || 'Raichuru Belaku'})
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleToggleBookmark}
              className={`p-2 rounded-sm border transition-colors ${
                bookmarked
                  ? 'bg-white dark:bg-black text-black dark:text-white border-white dark:border-black'
                  : 'border-white dark:border-black hover:bg-white hover:text-black dark:hover:bg-black dark:hover:text-white'
              }`}
              title={bookmarked ? 'Remove Bookmark' : 'Bookmark Article'}
            >
              <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-sm border border-white dark:border-black hover:bg-white hover:text-black dark:hover:bg-black dark:hover:text-white transition-colors"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Reader Tools Action Bar */}
        <div className="bg-white dark:bg-black border-b border-black dark:border-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex items-center space-x-1 bg-gray-100 dark:bg-gray-900 p-1 rounded-sm font-medium">
            <button
              onClick={() => setActiveTab('clipping')}
              className={`px-3 py-1 rounded-sm transition-colors flex items-center gap-1.5 ${
                activeTab === 'clipping' ? 'bg-black dark:bg-white text-white dark:text-black font-bold' : 'text-black dark:text-white'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" /> Article Clipping
            </button>
            <button
              onClick={() => setActiveTab('summary')}
              className={`px-3 py-1 rounded-sm transition-colors flex items-center gap-1 ${
                activeTab === 'summary' ? 'bg-black dark:bg-white text-white dark:text-black font-bold' : 'text-black dark:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> AI Summary
            </button>
            <button
              onClick={() => setActiveTab('ocr')}
              className={`px-3 py-1 rounded-sm transition-colors ${
                activeTab === 'ocr' ? 'bg-black dark:bg-white text-white dark:text-black font-bold' : 'text-black dark:text-white'
              }`}
            >
              🔍 Raw OCR
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleToggleSpeech}
              className={`px-3 py-1.5 rounded-sm border font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
                isPlayingAudio
                  ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white'
                  : 'bg-white dark:bg-black border-black dark:border-white text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black'
              }`}
            >
              {isPlayingAudio ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              {isPlayingAudio ? 'Stop Audio' : 'Audio (ಧ್ವನಿ)'}
            </button>
            <button onClick={handleShareWhatsApp} className="p-1.5 border border-black dark:border-white rounded-sm hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors" title="Share on WhatsApp">
              <Share2 className="w-4 h-4" />
            </button>
            <button onClick={handleCopyLink} className="p-1.5 border border-black dark:border-white rounded-sm hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors" title="Copy Link">
              {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
            <button onClick={handlePrint} className="p-1.5 border border-black dark:border-white rounded-sm hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors" title="Print">
              <Printer className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Article Main Body Content Area */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {/* Headlines & Metadata Header */}
          <div>
            <h2 className="text-2xl sm:text-3xl font-black font-serif leading-tight mb-2">
              {article.headline}
            </h2>
            {article.subheadline && (
              <h3 className="text-lg font-semibold font-serif mb-4 border-l-4 border-black dark:border-white pl-3 opacity-80">
                {article.subheadline}
              </h3>
            )}
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium opacity-60 pt-2 border-t border-black dark:border-white">
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {article.date}</span>
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {article.location || 'Raichur Bureau'}</span>
              <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {article.reporter || 'Correspondent'}</span>
              <span className="border border-black dark:border-white px-2 py-0.5 rounded-sm font-mono text-[11px]">Reads: {article.reads || 120}</span>
            </div>
          </div>

          {/* Active Tab Views */}
          {activeTab === 'clipping' && (
            <div className="space-y-6">
              {/* Primary Converted Article Image Clipping */}
              {pageImage && (
                <ArticleImageClipping
                  pageImage={pageImage}
                  hotspot={article.hotspot}
                  headline={article.headline}
                  pageNumber={article.pageNumber}
                  newspaperTitle={article.newspaperTitle}
                  newspaperDate={article.date}
                />
              )}

              {/* Optional Transcribed Text Accordion */}
              <div className="border border-gray-300 dark:border-slate-800 rounded-sm overflow-hidden">
                <button
                  onClick={() => setShowFullText(!showFullText)}
                  className="w-full bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-800 p-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#2563EB]" /> View Transcribed Article Text (ಲಿಖಿತ ಪಠ್ಯ ರೂಪ)
                  </span>
                  {showFullText ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {showFullText && (
                  <div className="p-4 bg-white dark:bg-slate-900 border-t border-gray-300 dark:border-slate-800">
                    <div className={`font-serif text-slate-800 dark:text-slate-200 whitespace-pre-line ${fontClasses[fontSize]}`}>
                      {article.fullText}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'summary' && (
            <div className="border border-black dark:border-white p-6 rounded-sm space-y-4">
              <div className="flex items-center gap-2 font-bold text-sm uppercase tracking-wider">
                <Sparkles className="w-5 h-5" /> AI Article Summary
              </div>
              <p className="text-base leading-relaxed font-sans">{article.summary}</p>
              <div className="pt-4 border-t border-black dark:border-white">
                <h4 className="text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-1 opacity-60">
                  <Tag className="w-3.5 h-3.5" /> Generated Key Tags
                </h4>
                <div className="flex flex-wrap gap-2">
                  {article.tags.map((tag) => (
                    <span key={tag} className="border border-black dark:border-white text-xs px-2.5 py-1 rounded-sm font-semibold uppercase tracking-wider">#{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ocr' && (
            <div className="bg-black dark:bg-white text-white dark:text-black p-4 rounded-sm font-mono text-xs sm:text-sm overflow-x-auto space-y-2 border border-black dark:border-white">
              <div className="opacity-60 font-bold border-b border-white dark:border-black pb-1 flex justify-between">
                <span>Raw OCR Scan Buffer</span>
                <span>Encoding: UTF-8 Kannada</span>
              </div>
              <p className="whitespace-pre-wrap leading-relaxed opacity-90">{article.ocrText || article.fullText}</p>
            </div>
          )}

          {/* Related Articles Drawer */}
          {relatedArticles.length > 0 && (
            <div className="pt-6 border-t border-black dark:border-white">
              <h4 className="text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                <ArrowRight className="w-4 h-4" /> Related Articles (ಸಂಬಂಧಿತ ಸುದ್ದಿಗಳು)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {relatedArticles.map((rel) => (
                  <div
                    key={rel.id}
                    onClick={() => onSelectRelatedArticle && onSelectRelatedArticle(rel)}
                    className="p-3 rounded-sm border border-black dark:border-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all cursor-pointer group"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">{rel.category} • Page {rel.pageNumber}</span>
                    <h5 className="text-sm font-bold line-clamp-2 mt-1 font-serif">{rel.headline}</h5>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

