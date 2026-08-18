import React, { useState, useEffect } from 'react';
import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url
).toString();
import {
  Newspaper as NewspaperType,
  Article,
  Category,
  Advertisement,
  DashboardStats,
  AdminUser
} from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import {
  UploadCloud,
  FileText,
  Tag,
  Image,
  BarChart3,
  RefreshCw,
  Trash2,
  Edit,
  Plus,
  CheckCircle2,
  AlertCircle,
  Eye,
  Sparkles,
  Layers,
  LogOut,
  ShieldCheck,
  Check,
  Newspaper as NewspaperIcon
} from 'lucide-react';

interface AdminDashboardProps {
  adminUser: AdminUser;
  newspapers: NewspaperType[];
  articles: Article[];
  categories: Category[];
  advertisements: Advertisement[];
  analytics: DashboardStats;
  onLogout: () => void;
  onRefreshData: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  adminUser,
  newspapers,
  articles,
  categories,
  advertisements,
  analytics,
  onLogout,
  onRefreshData
}) => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'upload' | 'newspapers' | 'articles' | 'categories' | 'ads'>('analytics');

  // Upload Form State
  const [title, setTitle] = useState<string>('ರಾಯಚೂರು ಬೆಳಕು - ರಾಯಚೂರು ಆವೃತ್ತಿ');
  const [edition, setEdition] = useState<string>('Raichur Edition (ರಾಯಚೂರು ಆವೃತ್ತಿ)');
  const [date, setDate] = useState<string>('2026-08-01');
  const [volume, setVolume] = useState<string>('01');
  const [issue, setIssue] = useState<string>('342');
  const [pageCount, setPageCount] = useState<number>(4);
  const [uploading, setUploading] = useState<boolean>(false);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadLogs, setUploadLogs] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [filePageImages, setFilePageImages] = useState<string[]>([]);
  const [converting, setConverting] = useState<boolean>(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string>('');
  const [uploadSuccess, setUploadSuccess] = useState<boolean>(false);

  // Article Edit Modal State
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);

  // New Category State
  const [newCatName, setNewCatName] = useState<string>('');
  const [newCatColor, setNewCatColor] = useState<string>('#2563eb');

  // New Ad State
  const [newAdTitle, setNewAdTitle] = useState<string>('');
  const [newAdImage, setNewAdImage] = useState<string>('https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80');
  const [newAdUrl, setNewAdUrl] = useState<string>('https://example.com');
  const [newAdPos, setNewAdPos] = useState<'header' | 'sidebar_top' | 'sidebar_bottom' | 'article_inline'>('header');

  // Listen to SSE live AI processing updates (only while uploading)
  useEffect(() => {
    if (!uploading) return;
    const eventSource = new EventSource('/api/admin/processing-stream');
    eventSource.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.status) {
          setUploadStatus(data.status);
          setUploadProgress(Math.min(100, data.progress));
          setUploadLogs((prev) => [...prev, data.logMessage]);
        }
      } catch (err) {
        console.error('SSE JSON error:', err);
      }
    };
    return () => eventSource.close();
  }, [uploading]);

  const convertPdfToImages = async (file: File): Promise<string[]> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const images: string[] = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({
        canvas,
        canvasContext: canvas.getContext('2d')!,
        viewport
      }).promise;
      images.push(canvas.toDataURL('image/png'));
    }
    return images;
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (!files.length) return;
    setSelectedFiles(files);
    setFilePageImages([]);
    setConverting(true);

    const allImages: string[] = [];
    for (const file of files) {
      if (file.type === 'application/pdf') {
        const pages = await convertPdfToImages(file);
        allImages.push(...pages);
      } else {
        const base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
        allImages.push(base64);
      }
    }
    setFilePageImages(allImages);
    setConverting(false);
  };

  const handleUploadNewspaper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploading || converting) return;
    setUploading(true);
    setUploadProgress(Math.min(100, 10));
    setUploadStatus('converting_pdf');
    setUploadLogs(['Initializing PDF page render buffers...']);
    setUploadError('');
    setUploadSuccess(false);

    const pageImages =
      filePageImages.length > 0
        ? filePageImages
        : newspapers[0]?.pages.map((p) => p.pageImage) || [
            'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=800&q=80'
          ];

    try {
      const res = await fetch('/api/admin/upload-newspaper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, edition, date, volume, issue, pageImages })
      });
      const data = await res.json();
      if (data.success) {
        setUploadLogs((prev) => [...prev, 'Upload received. AI layout engine analyzing columns & OCR...']);
        setTimeout(() => {
          setUploading(false);
          setUploadSuccess(true);
          setSelectedFiles([]);
          setFilePageImages([]);
          onRefreshData();
          setActiveTab('newspapers');
        }, 3000);
      } else {
        setUploadError(data.message || 'Upload failed.');
        setUploading(false);
      }
    } catch (err) {
      console.error('Upload Error:', err);
      setUploadError('Network error. Please try again.');
      setUploading(false);
    }
  };

  const handleReprocess = async (id: string) => {
    await fetch(`/api/newspapers/${id}/reprocess`, { method: 'POST' });
    onRefreshData();
  };

  const handleDeleteNewspaper = async (id: string) => {
    if (confirm('Are you sure you want to delete this newspaper edition?')) {
      await fetch(`/api/newspapers/${id}`, { method: 'DELETE' });
      onRefreshData();
    }
  };

  const handleSaveArticleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle) return;

    await fetch(`/api/articles/${editingArticle.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingArticle)
    });

    setEditingArticle(null);
    onRefreshData();
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName) return;

    await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newCatName, color: newCatColor })
    });

    setNewCatName('');
    onRefreshData();
  };

  const handleCreateAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdTitle) return;

    await fetch('/api/ads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newAdTitle,
        imageUrl: newAdImage,
        targetUrl: newAdUrl,
        position: newAdPos
      })
    });

    setNewAdTitle('');
    onRefreshData();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Top Admin Header Bar */}
      <div className="bg-slate-900 text-white p-6 rounded-3xl border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-red-600 text-white rounded-2xl shadow">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-black font-serif">Chief Editor Admin Dashboard</h2>
            <p className="text-xs text-slate-400">
              Welcome <span className="text-amber-400 font-bold">{adminUser.username}</span> ({adminUser.email})
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={onRefreshData}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-4 h-4 text-amber-400" /> Refresh Data
          </button>

          <button
            onClick={onLogout}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        {[
          { id: 'analytics', label: '📊 System Analytics', icon: BarChart3 },
          { id: 'upload', label: '⚡ Upload PDF & AI Scan', icon: UploadCloud },
          { id: 'newspapers', label: '📰 Newspapers Manager', icon: NewspaperIcon },
          { id: 'articles', label: '📝 OCR Articles Editor', icon: FileText },
          { id: 'categories', label: '🏷️ News Categories', icon: Tag },
          { id: 'ads', label: '📢 Ad Banners', icon: Image }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
              activeTab === tab.id
                ? 'bg-red-600 text-white shadow-md'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: System Analytics Overview */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          {/* Key Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Total Newspapers
              </span>
              <span className="text-3xl font-black text-slate-900 dark:text-white mt-1 block">
                {analytics.totalNewspapers}
              </span>
              <span className="text-[11px] text-emerald-500 font-semibold mt-2 block">
                {analytics.todayUploads} Uploaded Today
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Indexed Articles
              </span>
              <span className="text-3xl font-black text-slate-900 dark:text-white mt-1 block">
                {analytics.totalArticles}
              </span>
              <span className="text-[11px] text-amber-500 font-semibold mt-2 block">
                100% Hotspot Clickable
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                AI OCR Accuracy
              </span>
              <span className="text-3xl font-black text-emerald-600 mt-1 block">
                {analytics.ocrSuccessRate}%
              </span>
              <span className="text-[11px] text-slate-500 font-semibold mt-2 block">
                Gemini OCR Engine
              </span>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Total Reader Visitors
              </span>
              <span className="text-3xl font-black text-slate-900 dark:text-white mt-1 block">
                {analytics.totalVisitors.toLocaleString()}
              </span>
              <span className="text-[11px] text-blue-500 font-semibold mt-2 block">
                Public Reader Analytics
              </span>
            </div>
          </div>

          {/* Recharts Traffic & Analytics Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
              <h3 className="font-bold text-lg font-serif text-slate-900 dark:text-white">
                Reader Traffic Timeline (30 Days)
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics.analyticsTimeline}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="date" stroke="#888888" fontSize={11} />
                    <YAxis stroke="#888888" fontSize={11} />
                    <Tooltip />
                    <Line type="monotone" dataKey="visitors" stroke="#dc2626" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
              <h3 className="font-bold text-lg font-serif text-slate-900 dark:text-white">
                Most Read Articles Reads Count
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.mostReadArticles}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="headline" stroke="#888888" fontSize={10} tick={false} />
                    <YAxis stroke="#888888" fontSize={11} />
                    <Tooltip />
                    <Bar dataKey="reads" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Upload Newspaper PDF & AI Scan */}
      {activeTab === 'upload' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
          <div>
            <h3 className="text-2xl font-black font-serif text-slate-900 dark:text-white flex items-center gap-2">
              <UploadCloud className="w-6 h-6 text-red-600" /> Upload Newspaper PDF / Images
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Select newspaper edition PDF or high-res page buffers. The AI system will automatically detect article boundaries, generate OCR text, and publish clickable hotspots!
            </p>
          </div>

          <form onSubmit={handleUploadNewspaper} className="space-y-6 text-xs font-bold">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">
                  Edition Title (ಶೀರ್ಷಿಕೆ)
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl p-3 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">
                  Edition District
                </label>
                <select
                  value={edition}
                  onChange={(e) => setEdition(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl p-3 text-sm text-slate-900 dark:text-white"
                >
                  <option value="Raichur Edition (ರಾಯಚೂರು ಆವೃತ್ತಿ)">Raichur Edition (ರಾಯಚೂರು)</option>
                  <option value="Kalaburagi Edition (ಕಲಬುರಗಿ ಆವೃತ್ತಿ)">Kalaburagi Edition (ಕಲಬುರಗಿ)</option>
                  <option value="Ballari Edition (ಬಳ್ಳಾರಿ ಆವೃತ್ತಿ)">Ballari Edition (ಬಳ್ಳಾರಿ)</option>
                  <option value="Bidar Edition (ಬೀದರ್ ಆವೃತ್ತಿ)">Bidar Edition (ಬೀದರ್)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Publication Date</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl p-3 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Issue Number</label>
                <input
                  type="text"
                  value={issue}
                  onChange={(e) => setIssue(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl p-3 text-sm text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* File Upload Dropzone */}
            <div
              className="border-2 border-dashed border-red-400 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/20 rounded-2xl p-8 text-center space-y-3 cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,application/pdf"
                multiple
                className="hidden"
                onChange={handleFileSelect}
              />
              <UploadCloud className="w-12 h-12 text-red-600 mx-auto animate-bounce" />
              {selectedFiles.length > 0 ? (
                <div className="space-y-1">
                  {converting ? (
                    <p className="text-sm font-bold text-amber-500 animate-pulse">⏳ Converting PDF pages to images...</p>
                  ) : (
                    <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      ✅ {filePageImages.length} page{filePageImages.length > 1 ? 's' : ''} ready
                    </p>
                  )}
                  {selectedFiles.map((f, i) => (
                    <p key={i} className="text-xs text-slate-500">{f.name} ({(f.size / 1024).toFixed(1)} KB)</p>
                  ))}
                  <p className="text-xs text-slate-400 mt-1">Click to change files</p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Click to select Newspaper PDF or Page Images
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Supports .PDF, .PNG, .JPG — multiple files allowed (one per page)
                  </p>
                </div>
              )}
              <button
                type="button"
                className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 px-4 py-2 rounded-xl text-xs font-bold shadow-sm"
                onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
              >
                Browse Local Files
              </button>
            </div>

            {/* AI Live SSE Progress Stream Status Bar */}
            {uploading && (
              <div className="bg-slate-950 text-white p-6 rounded-2xl space-y-4 border border-slate-800">
                <div className="flex items-center justify-between text-xs font-bold text-amber-400">
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400 animate-spin" /> Live AI Pipeline Progress
                  </span>
                  <span>{Math.min(100, uploadProgress)}% Completed</span>
                </div>

                <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${Math.min(100, uploadProgress)}%` }}
                    className="bg-gradient-to-r from-red-600 to-amber-500 h-full transition-all duration-300"
                  ></div>
                </div>

                <div className="bg-black/80 p-3 rounded-lg font-mono text-xs text-emerald-400 space-y-1 max-h-36 overflow-y-auto border border-slate-800">
                  {uploadLogs.map((log, idx) => (
                    <p key={idx}>&gt; {log}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Upload Error / Success Messages */}
            {uploadError && (
              <div className="p-3 bg-red-100 text-red-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" /> {uploadError}
              </div>
            )}
            {uploadSuccess && (
              <div className="p-3 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" /> Newspaper uploaded and published successfully!
              </div>
            )}

            <button
              type="submit"
              disabled={uploading || converting}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-2xl text-sm flex items-center justify-center gap-2 shadow-lg hover:shadow-red-600/30 transition-all disabled:opacity-50"
            >
              {converting ? 'Converting PDF pages...' : uploading ? 'Processing AI Pipeline...' : 'Upload & Start Automatic AI Hotspot OCR Engine'}
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: Newspapers List Manager */}
      {activeTab === 'newspapers' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
          <h3 className="font-bold text-lg font-serif text-slate-900 dark:text-white">
            Manage Published Newspaper Editions ({newspapers.length})
          </h3>

          <div className="space-y-3">
            {newspapers.map((np) => (
              <div
                key={np.id}
                className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={np.coverImage}
                    alt={np.title}
                    className="w-12 h-16 object-cover rounded shadow border"
                  />
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 font-serif">
                      {np.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Date: {np.date} • {np.edition} • {np.totalPages} Pages
                    </p>
                    <span
                      className="inline-block mt-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded"
                      title="Processing status: completed means the newspaper is fully processed and published to readers"
                    >
                      Status: {np.processingStatus || 'completed'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleReprocess(np.id)}
                    className="p-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-bold flex items-center gap-1 shadow"
                    title="Trigger AI Reprocessing"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> AI Reprocess
                  </button>

                  <button
                    onClick={() => handleDeleteNewspaper(np.id)}
                    className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow"
                    title="Delete Edition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Articles OCR Editor */}
      {activeTab === 'articles' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
          <h3 className="font-bold text-lg font-serif text-slate-900 dark:text-white">
            Indexed OCR Articles ({articles.length})
          </h3>

          <div className="space-y-3">
            {articles.map((art) => (
              <div
                key={art.id}
                className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl flex items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="bg-red-600 text-white font-bold px-2 py-0.5 rounded text-[10px] uppercase">
                      {art.category}
                    </span>
                    <span className="text-slate-400 font-mono">
                      Page {art.pageNumber} • Hotspot: [{art.hotspot.x}%, {art.hotspot.y}%, {art.hotspot.width}%, {art.hotspot.height}%]
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 font-serif">
                    {art.headline}
                  </h4>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditingArticle(art)}
                    className="px-3 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-red-600 transition-colors"
                  >
                    <Edit className="w-3.5 h-3.5" /> Edit OCR & Bounds
                  </button>
                  <button
                    onClick={async () => {
                      if (confirm('Delete this article?')) {
                        await fetch(`/api/articles/${art.id}`, { method: 'DELETE' });
                        onRefreshData();
                      }
                    }}
                    className="p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl"
                    title="Delete Article"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Article Edit Modal */}
          {editingArticle && (
            <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-slate-900 border rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-4 text-xs font-bold">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Edit Article Details
                </h3>

                <div>
                  <label className="block text-slate-500 mb-1">Headline</label>
                  <input
                    type="text"
                    value={editingArticle.headline}
                    onChange={(e) => setEditingArticle({ ...editingArticle, headline: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl p-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 mb-1">Full OCR Text</label>
                  <textarea
                    rows={6}
                    value={editingArticle.fullText}
                    onChange={(e) => setEditingArticle({ ...editingArticle, fullText: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl p-2.5 text-sm"
                  ></textarea>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="block text-slate-500 mb-1">Hotspot X (%)</label>
                    <input
                      type="number"
                      value={editingArticle.hotspot.x}
                      onChange={(e) => setEditingArticle({
                        ...editingArticle,
                        hotspot: { ...editingArticle.hotspot, x: parseFloat(e.target.value) || 0 }
                      })}
                      className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl p-2"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Hotspot Y (%)</label>
                    <input
                      type="number"
                      value={editingArticle.hotspot.y}
                      onChange={(e) => setEditingArticle({
                        ...editingArticle,
                        hotspot: { ...editingArticle.hotspot, y: parseFloat(e.target.value) || 0 }
                      })}
                      className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl p-2"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Width (%)</label>
                    <input
                      type="number"
                      value={editingArticle.hotspot.width}
                      onChange={(e) => setEditingArticle({
                        ...editingArticle,
                        hotspot: { ...editingArticle.hotspot, width: parseFloat(e.target.value) || 0 }
                      })}
                      className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl p-2"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Height (%)</label>
                    <input
                      type="number"
                      value={editingArticle.hotspot.height}
                      onChange={(e) => setEditingArticle({
                        ...editingArticle,
                        hotspot: { ...editingArticle.hotspot, height: parseFloat(e.target.value) || 0 }
                      })}
                      className="w-full bg-slate-50 dark:bg-slate-800 border rounded-xl p-2"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-4 border-t">
                  <button
                    onClick={() => setEditingArticle(null)}
                    className="px-4 py-2 bg-slate-200 dark:bg-slate-800 rounded-xl text-slate-700 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveArticleEdit}
                    className="px-4 py-2 bg-red-600 text-white rounded-xl"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: Categories Manager */}
      {activeTab === 'categories' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-sm">
          <h3 className="font-bold text-lg font-serif text-slate-900 dark:text-white">
            Manage News Categories
          </h3>

          <form onSubmit={handleCreateCategory} className="flex gap-3 text-xs font-bold">
            <input
              type="text"
              placeholder="New Category Name (e.g. Sports - ಕ್ರೀಡೆ)..."
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              className="flex-1 bg-slate-50 dark:bg-slate-800 border rounded-xl p-3"
            />
            <input
              type="color"
              value={newCatColor}
              onChange={(e) => setNewCatColor(e.target.value)}
              className="w-12 h-11 bg-transparent cursor-pointer rounded-xl"
            />
            <button type="submit" className="bg-red-600 text-white px-5 rounded-xl font-bold">
              Add Category
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {categories.map((c) => (
              <div
                key={c.id}
                className="p-3 bg-slate-50 dark:bg-slate-800 border rounded-xl flex items-center justify-between"
              >
                <span className="flex items-center gap-2 font-bold text-xs">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }}></span>
                  {c.name}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {articles.filter((a) => a.category.includes(c.name)).length} news
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: Advertisements Manager */}
      {activeTab === 'ads' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-sm">
          <h3 className="font-bold text-lg font-serif text-slate-900 dark:text-white">
            Manage Advertisements & Sponsors
          </h3>

          <form onSubmit={handleCreateAd} className="space-y-4 text-xs font-bold">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Ad Campaign Title..."
                value={newAdTitle}
                onChange={(e) => setNewAdTitle(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border rounded-xl p-3"
              />
              <input
                type="text"
                placeholder="Target Banner Image URL..."
                value={newAdImage}
                onChange={(e) => setNewAdImage(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border rounded-xl p-3"
              />
            </div>
            <button type="submit" className="bg-red-600 text-white py-3 px-6 rounded-xl font-bold">
              Create Ad Banner
            </button>
          </form>

          <div className="space-y-3">
            {advertisements.map((ad) => (
              <div
                key={ad.id}
                className="p-4 bg-slate-50 dark:bg-slate-800 border rounded-2xl flex items-center justify-between"
              >
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{ad.title}</h4>
                  <p className="text-xs text-slate-400">Position: {ad.position} • Clicks: {ad.clicks}</p>
                </div>
                <span className="text-xs font-bold text-emerald-500" title="This advertisement is live and visible to readers">✓ Active</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
