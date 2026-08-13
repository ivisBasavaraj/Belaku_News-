export interface ArticleHotspot {
  x: number; // percentage from left (0-100)
  y: number; // percentage from top (0-100)
  width: number; // percentage width (0-100)
  height: number; // percentage height (0-100)
}

export interface Article {
  id: string;
  newspaperId: string;
  newspaperTitle: string;
  pageNumber: number;
  headline: string;
  subheadline?: string;
  fullText: string;
  ocrText: string;
  croppedImage?: string; // Data URL or upload path
  hotspot: ArticleHotspot;
  category: string;
  reporter?: string;
  location?: string;
  date: string; // YYYY-MM-DD
  edition: string;
  summary: string;
  tags: string[];
  isPublished: boolean;
  views: number;
  reads: number;
  shares: number;
  createdAt: string;
}

export interface NewspaperPage {
  id: string;
  newspaperId: string;
  pageNumber: number;
  pageImage: string; // Image URL / Data URL
  width: number;
  height: number;
  articleIds: string[];
}

export interface Newspaper {
  id: string;
  title: string;
  edition: string;
  date: string; // YYYY-MM-DD
  volume: string;
  issue: string;
  totalPages: number;
  pages: NewspaperPage[];
  coverImage: string;
  isPublished: boolean;
  processingStatus: 'queued' | 'converting_pdf' | 'detecting_layout' | 'ocr_extracting' | 'completed' | 'failed';
  processingProgress: number; // 0-100
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  color: string;
  iconName: string;
  articleCount?: number;
}

export interface Advertisement {
  id: string;
  title: string;
  type: 'banner' | 'sidebar' | 'sponsored';
  imageUrl: string;
  targetUrl: string;
  position: 'header' | 'sidebar_top' | 'sidebar_bottom' | 'article_inline' | 'footer';
  clicks: number;
  impressions: number;
  active: boolean;
}

export interface VisitorAnalytics {
  date: string;
  pageViews: number;
  uniqueVisitors: number;
  ePaperReads: number;
}

export interface DashboardStats {
  totalNewspapers: number;
  totalArticles: number;
  todayUploads: number;
  ocrSuccessRate: number;
  aiDetectionRate: number;
  totalVisitors: number;
  mostReadArticles: Article[];
  analyticsTimeline: VisitorAnalytics[];
}

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  token: string;
  role: 'admin';
}
