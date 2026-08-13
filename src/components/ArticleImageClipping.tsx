import React, { useState, useEffect, useRef } from 'react';
import {
  Download,
  Copy,
  Check,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  Image as ImageIcon,
  FileImage,
  Layers
} from 'lucide-react';
import { ArticleHotspot, Newspaper } from '../types';
import { drawHeaderMastheadOnCanvas } from '../utils/headerMasthead';

interface ArticleImageClippingProps {
  pageImage: string;
  hotspot: ArticleHotspot;
  headline: string;
  pageNumber: number;
  newspaperTitle?: string;
  newspaperDate?: string;
  showControls?: boolean;
}

export const ArticleImageClipping: React.FC<ArticleImageClippingProps> = ({
  pageImage,
  hotspot,
  headline,
  pageNumber,
  newspaperTitle = 'Raichuru Belaku',
  newspaperDate,
  showControls = true
}) => {
  const [croppedDataUrl, setCroppedDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [isZoomed, setIsZoomed] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    const pageImg = new Image();
    pageImg.crossOrigin = 'anonymous';

    const headerImg = new Image();
    headerImg.crossOrigin = 'anonymous';

    let pageLoaded = false;
    let headerLoaded = false;

    const renderCombinedCanvas = () => {
      if (!isMounted || !pageLoaded) return;

      const naturalW = pageImg.naturalWidth || 800;
      const naturalH = pageImg.naturalHeight || 1200;

      // Calculate pixel coordinates from percentage hotspot
      const sx = Math.max(0, (hotspot.x / 100) * naturalW);
      const sy = Math.max(0, (hotspot.y / 100) * naturalH);
      const sw = Math.min(naturalW - sx, (hotspot.width / 100) * naturalW);
      const sh = Math.min(naturalH - sy, (hotspot.height / 100) * naturalH);

      // Define target canvas dimensions (min 900px wide for high resolution)
      const targetWidth = Math.max(900, Math.round(sw * 2));
      const cropScale = targetWidth / sw;
      const targetCropHeight = Math.round(sh * cropScale);

      // Masthead banner height and metadata strip height
      const headerHeight = Math.round(targetWidth * 0.18);
      const metaStripHeight = 38;
      const totalCanvasHeight = headerHeight + metaStripHeight + targetCropHeight + 8;

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = totalCanvasHeight;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // 1. Fill canvas background white
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetWidth, totalCanvasHeight);

        // 2. Draw Attached Header Banner Image
        if (headerLoaded && headerImg.complete) {
          ctx.drawImage(headerImg, 0, 0, targetWidth, headerHeight);
        } else {
          drawHeaderMastheadOnCanvas(
            ctx,
            targetWidth,
            pageNumber,
            newspaperDate || '01-08-2026'
          );
        }

        // 3. Draw Publication Metadata Strip
        const metaY = headerHeight;
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(0, metaY, targetWidth, metaStripHeight);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          `  PAGE ${pageNumber} ARTICLE CLIP  •  ${headline.substring(0, 48)}`,
          12,
          metaY + metaStripHeight / 2
        );

        ctx.textAlign = 'right';
        ctx.fillStyle = '#60A5FA';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(
          `DATE: ${newspaperDate || '01-08-2026'}  `,
          targetWidth - 12,
          metaY + metaStripHeight / 2
        );

        // 4. Draw Cropped Section of Original Newspaper Page
        const cropY = headerHeight + metaStripHeight;
        ctx.drawImage(
          pageImg,
          sx,
          sy,
          sw,
          sh,
          0,
          cropY,
          targetWidth,
          targetCropHeight
        );

        // 5. Draw Outer Border Frame
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, targetWidth - 4, totalCanvasHeight - 4);

        const dataUrl = canvas.toDataURL('image/png');
        setCroppedDataUrl(dataUrl);
      }
      setLoading(false);
    };

    headerImg.onload = () => {
      headerLoaded = true;
      if (pageLoaded) renderCombinedCanvas();
    };
    headerImg.onerror = () => {
      headerLoaded = false;
      if (pageLoaded) renderCombinedCanvas();
    };
    headerImg.src = '/header_banner.svg';

    pageImg.onload = () => {
      pageLoaded = true;
      renderCombinedCanvas();
    };
    pageImg.onerror = () => {
      if (isMounted) setLoading(false);
    };
    pageImg.src = pageImage;

    return () => {
      isMounted = false;
    };
  }, [pageImage, hotspot, headline, pageNumber, newspaperDate]);

  const handleDownloadImage = () => {
    if (!croppedDataUrl) return;
    const link = document.createElement('a');
    link.href = croppedDataUrl;
    const cleanHeadline = headline.replace(/[^a-zA-Z0-9-]/g, '_').substring(0, 30);
    link.download = `Article_Clipping_${cleanHeadline || 'newspaper'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyImage = async () => {
    if (!croppedDataUrl) return;
    try {
      const response = await fetch(croppedDataUrl);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy image to clipboard', err);
    }
  };

  return (
    <div className="space-y-3 w-full">
      {/* Control Action Toolbar */}
      {showControls && (
        <div className="bg-[#0F172A] text-white px-4 py-2 rounded-sm border border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-400"></span>
            <span className="font-bold uppercase tracking-wider text-slate-200">
              Article Image Clipping (ಆಯ್ದ ಪತ್ರಿಕೆಯ ಭಾಗ)
            </span>
            <span className="text-slate-400 font-mono text-[11px]">
              [ P{pageNumber} Border Box: {Math.round(hotspot.width)}% × {Math.round(hotspot.height)}% ]
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyImage}
              disabled={!croppedDataUrl}
              className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white font-bold px-2.5 py-1 rounded-sm border border-slate-600 flex items-center gap-1.5 transition-colors uppercase tracking-wider text-[11px]"
              title="Copy Image to Clipboard"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-blue-400" />}
              {copied ? 'Copied Image!' : 'Copy Image'}
            </button>

            <button
              onClick={handleDownloadImage}
              disabled={!croppedDataUrl}
              className="bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white font-bold px-3 py-1 rounded-sm shadow-sm flex items-center gap-1.5 transition-colors uppercase tracking-wider text-[11px]"
              title="Download PNG Clipping"
            >
              <Download className="w-3.5 h-3.5" /> Download Clipping
            </button>

            <button
              onClick={() => setIsZoomed(!isZoomed)}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 p-1.5 rounded-sm border border-slate-600"
              title="Full Resolution Zoom"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Primary Display Frame: Mapped Border-Line Cropped Image */}
      <div className="relative bg-gray-200 dark:bg-slate-950 p-4 rounded-sm border border-gray-300 dark:border-slate-800 shadow-inner flex flex-col items-center justify-center min-h-[220px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-8 space-y-3 text-gray-500 dark:text-slate-400">
            <Sparkles className="w-8 h-8 text-[#2563EB] animate-spin" />
            <p className="text-xs font-bold uppercase tracking-wider">Converting Article Box Region to Image...</p>
          </div>
        ) : croppedDataUrl ? (
          <div className="relative max-w-full overflow-auto bg-white p-2 sm:p-4 rounded-sm shadow-xl border-2 border-slate-800 transition-all">
            {/* Newspaper Masthead Tag on Clipping */}
            <div className="border-b border-slate-900 pb-1 mb-3 flex items-center justify-between text-[10px] font-bold text-slate-700 uppercase tracking-wider">
              <span>{newspaperTitle} • Page {pageNumber}</span>
              <span>{newspaperDate || 'Daily Edition'}</span>
            </div>

            <img
              src={croppedDataUrl}
              alt={headline}
              className="max-h-[550px] w-auto object-contain mx-auto border border-slate-900 shadow-sm"
              style={{ transform: `scale(${zoomLevel})`, transition: 'transform 0.15s ease' }}
            />

            {/* Bottom Citation Line */}
            <div className="border-t border-slate-900 pt-1 mt-3 flex items-center justify-between text-[9px] font-bold text-slate-500 uppercase tracking-widest">
              <span>Interactive Article Snippet</span>
              <span>Borders Mapped from Original Scan</span>
            </div>
          </div>
        ) : (
          /* Inline SVG Clip-Path Fallback if Canvas hasn't finished */
          <div className="relative w-full overflow-hidden bg-white border-2 border-slate-800 rounded-sm p-4 shadow-lg">
            <div
              style={{
                backgroundImage: `url("${pageImage}")`,
                backgroundPosition: `${hotspot.x}% ${hotspot.y}%`,
                backgroundSize: `${100 / (hotspot.width / 100)}% ${100 / (hotspot.height / 100)}%`,
                height: '320px',
                width: '100%'
              }}
              className="bg-no-repeat rounded-sm border border-slate-800"
            />
          </div>
        )}
      </div>

      {/* Full-Screen Zoom Lightbox Modal */}
      {isZoomed && croppedDataUrl && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col p-4 animate-fadeIn">
          <div className="flex items-center justify-between bg-[#0F172A] text-white px-4 py-2 rounded-t-sm border-b border-slate-700">
            <div className="flex items-center gap-2">
              <FileImage className="w-4 h-4 text-blue-400" />
              <span className="font-bold text-xs uppercase tracking-wider">{headline}</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center bg-slate-800 border border-slate-700 rounded-sm">
                <button
                  onClick={() => setZoomLevel((z) => Math.max(0.7, z - 0.2))}
                  className="p-1.5 hover:bg-slate-700 text-slate-300"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="px-2 text-xs font-mono text-blue-300 font-bold">
                  {Math.round(zoomLevel * 100)}%
                </span>
                <button
                  onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.2))}
                  className="p-1.5 hover:bg-slate-700 text-slate-300"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setZoomLevel(1)}
                  className="p-1.5 hover:bg-slate-700 text-slate-400 border-l border-slate-700"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                onClick={handleDownloadImage}
                className="bg-[#2563EB] hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-sm text-xs uppercase tracking-wider flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Download
              </button>

              <button
                onClick={() => setIsZoomed(false)}
                className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-3 py-1.5 rounded-sm text-xs uppercase tracking-wider"
              >
                Close
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-6 flex items-center justify-center bg-[#525659]">
            <img
              src={croppedDataUrl}
              alt={headline}
              style={{ transform: `scale(${zoomLevel})`, transition: 'transform 0.15s ease' }}
              className="max-w-none shadow-2xl border-2 border-slate-900 bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
};
