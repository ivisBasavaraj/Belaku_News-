import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { BreakingNewsTicker } from './components/BreakingNewsTicker';
import { ArticleModal } from './components/ArticleModal';

import { HomePage } from './pages/HomePage';
import { EPaperPage } from './pages/EPaperPage';
import { ArchivePage } from './pages/ArchivePage';
import { CategoriesPage } from './pages/CategoriesPage';
import { SearchPage } from './pages/SearchPage';
import { BreakingNewsPage } from './pages/BreakingNewsPage';
import { AboutContactPage } from './pages/AboutContactPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboard } from './pages/AdminDashboard';

import { Newspaper, Article, Category, Advertisement, DashboardStats, AdminUser } from './types';
import { SEED_NEWSPAPER, SEED_ARTICLES, SEED_CATEGORIES, SEED_ADS, INITIAL_ANALYTICS } from './data/seedData';

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [selectedEdition, setSelectedEdition] = useState<string>('Raichur Edition (ರಾಯಚೂರು ಆವೃತ್ತಿ)');

  // Data states
  const [newspapers, setNewspapers] = useState<Newspaper[]>([SEED_NEWSPAPER]);
  const [articles, setArticles] = useState<Article[]>(SEED_ARTICLES);
  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [advertisements, setAdvertisements] = useState<Advertisement[]>(SEED_ADS);
  const [analytics, setAnalytics] = useState<DashboardStats>(INITIAL_ANALYTICS);

  // Selected active items
  const [selectedNewspaper, setSelectedNewspaper] = useState<Newspaper>(SEED_NEWSPAPER);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [selectedCategoryName, setSelectedCategoryName] = useState<string>('Local News (ಸ್ಥಳೀಯ ಸುದ್ದಿ)');

  // Admin Auth state
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);

  // Toggle Dark Mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Load Data from Server API
  const loadServerData = async () => {
    try {
      const [npRes, artRes, catRes, adRes, statRes] = await Promise.all([
        fetch('/api/newspapers?admin=true'),
        fetch('/api/articles'),
        fetch('/api/categories'),
        fetch('/api/ads'),
        fetch('/api/analytics')
      ]);

      if (npRes.ok) {
        const d = await npRes.json();
        if (d.newspapers && d.newspapers.length > 0) {
          setNewspapers(d.newspapers);
          setSelectedNewspaper(d.newspapers[0]);
        }
      }
      if (artRes.ok) {
        const d = await artRes.json();
        if (d.articles) setArticles(d.articles);
      }
      if (catRes.ok) {
        const d = await catRes.json();
        if (d.categories) setCategories(d.categories);
      }
      if (adRes.ok) {
        const d = await adRes.json();
        if (d.advertisements) setAdvertisements(d.advertisements);
      }
      if (statRes.ok) {
        const d = await statRes.json();
        if (d.stats) setAnalytics(d.stats);
      }
    } catch (err) {
      console.warn('API fetch warning, using seed data fallback:', err);
    }
  };

  useEffect(() => {
    loadServerData();
  }, []);

  const handleNavigate = (tab: string) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenArticle = (article: Article) => {
    setSelectedArticle(article);
    // Track article read counter on server
    fetch(`/api/articles/${article.id}/track-read`, { method: 'POST' }).catch(() => {});
  };

  return (
    <div className="min-h-screen bg-white text-black flex flex-col" style={{fontFamily:"Georgia,'Times New Roman',serif"}}>
      {/* Header */}
      <Header
        currentTab={currentTab}
        onNavigate={handleNavigate}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        isAdmin={!!adminUser}
        selectedEdition={selectedEdition}
        onSelectEdition={setSelectedEdition}
      />

      {/* Breaking News Ticker */}
      <BreakingNewsTicker
        articles={articles}
        onSelectArticle={handleOpenArticle}
      />

      {/* Main Content Router View */}
      <main className="flex-1">
        {currentTab === 'home' && (
          <HomePage
            newspaper={selectedNewspaper}
            articles={articles}
            categories={categories}
            advertisements={advertisements}
            onSelectArticle={handleOpenArticle}
            onNavigate={handleNavigate}
            onSelectCategory={(cat) => setSelectedCategoryName(cat)}
          />
        )}

        {currentTab === 'epaper' && (
          <EPaperPage
            newspaper={selectedNewspaper}
            articles={articles}
            onSelectArticle={handleOpenArticle}
          />
        )}

        {currentTab === 'archive' && (
          <ArchivePage
            newspapers={newspapers}
            onSelectNewspaper={(np) => setSelectedNewspaper(np)}
            onNavigate={handleNavigate}
          />
        )}

        {currentTab === 'categories' && (
          <CategoriesPage
            categories={categories}
            articles={articles}
            selectedCategoryName={selectedCategoryName}
            onSelectArticle={handleOpenArticle}
          />
        )}

        {currentTab === 'search' && (
          <SearchPage
            articles={articles}
            categories={categories}
            onSelectArticle={handleOpenArticle}
          />
        )}

        {currentTab === 'breaking' && (
          <BreakingNewsPage
            articles={articles}
            onSelectArticle={handleOpenArticle}
          />
        )}

        {currentTab === 'about' && <AboutContactPage />}

        {currentTab === 'admin-login' && (
          <AdminLoginPage
            onLoginSuccess={(user) => {
              setAdminUser(user);
              setCurrentTab('admin');
            }}
          />
        )}

        {currentTab === 'admin' && adminUser && (
          <AdminDashboard
            adminUser={adminUser}
            newspapers={newspapers}
            articles={articles}
            categories={categories}
            advertisements={advertisements}
            analytics={analytics}
            onLogout={() => {
              setAdminUser(null);
              setCurrentTab('home');
            }}
            onRefreshData={loadServerData}
          />
        )}
      </main>

      {/* Interactive Article Modal */}
      {selectedArticle && (
        <ArticleModal
          article={selectedArticle}
          newspaper={selectedNewspaper}
          newspapers={newspapers}
          onClose={() => setSelectedArticle(null)}
          onSelectRelatedArticle={(rel) => setSelectedArticle(rel)}
          relatedArticles={articles.filter(
            (a) => a.id !== selectedArticle.id && a.category === selectedArticle.category
          )}
        />
      )}

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
};

export default App;
