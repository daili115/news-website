import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Home, 
  Globe, 
  Search, 
  Menu, 
  ChevronRight, 
  Clock, 
  RefreshCw,
  Newspaper,
  X,
  Share2,
  Bookmark,
  Heart
} from 'lucide-react';
import { fetchNews } from './services/geminiService';
import { NewsArticle, NewsCategory, FetchStatus, Language } from './types';
import { GlassCard, Badge, Spinner, SkeletonCard, LanguageToggle } from './components/UIComponents';

// --- Translation Dictionary ---
const translations = {
  en: {
    appTitle: 'GlassNews',
    nav: {
      today: 'Today',
      domestic: 'Domestic',
      international: 'International',
      search: 'Search',
      favorites: 'Favorites'
    },
    headers: {
      topStory: 'Top Story',
      latest: 'Latest Stories',
      discover: 'Discover Stories',
      results: 'Results for',
      editorChoice: "Editor's Choice",
      breaking: "BREAKING",
      favorites: "Your Library"
    },
    placeholders: {
      search: "Search for topics (e.g., 'Space Exploration', 'Apple')"
    },
    actions: {
      readMore: 'Read More',
      refresh: 'Refresh Feed',
      tryAgain: 'Try Again',
      close: 'Close',
      share: 'Share'
    },
    status: {
      loading: 'Loading...',
      error: 'Could not fetch news',
      errorDesc: "We're having trouble connecting to the news stream.",
      noData: 'No articles found. Try searching for something else.',
      noFavorites: 'No bookmarks yet. Save articles to read them later.',
      readTime: 'min read',
      updated: 'Updated',
      source: 'Source'
    }
  },
  zh: {
    appTitle: 'GlassNews',
    nav: {
      today: '今日推荐',
      domestic: '国内新闻',
      international: '国际新闻',
      search: '搜索发现',
      favorites: '我的收藏'
    },
    headers: {
      topStory: '头条新闻',
      latest: '最新资讯',
      discover: '探索新闻',
      results: '搜索结果：',
      editorChoice: "编辑精选",
      breaking: "突发",
      favorites: "收藏列表"
    },
    placeholders: {
      search: "搜索感兴趣的话题 (例如：'太空探索', '苹果')"
    },
    actions: {
      readMore: '阅读全文',
      refresh: '刷新列表',
      tryAgain: '重试',
      close: '关闭',
      share: '分享'
    },
    status: {
      loading: '加载中...',
      error: '获取新闻失败',
      errorDesc: "连接新闻源时出现问题。",
      noData: '未找到相关文章，请尝试搜索其他内容。',
      noFavorites: '暂无收藏。点击文章中的书签图标保存以便稍后阅读。',
      readTime: '分钟阅读',
      updated: '更新于',
      source: '来源'
    }
  }
};

// --- Components defined within App to share state context cleanly ---

const ArticleDetail: React.FC<{ 
  article: NewsArticle; 
  onClose: () => void; 
  t: any;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
}> = ({ article, onClose, t, isBookmarked, onToggleBookmark }) => {
  // Prevent scrolling on body when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center sm:p-0 md:p-6 lg:p-12">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity duration-300 animate-in fade-in" 
        onClick={onClose}
      />
      
      {/* Modal Container - Light Mode: White background */}
      <div className="relative w-full max-w-4xl h-[92vh] md:h-[85vh] bg-white md:rounded-3xl rounded-t-[2rem] overflow-hidden flex flex-col shadow-2xl shadow-black/20 ring-1 ring-black/5 animate-in slide-in-from-bottom-10 fade-in duration-300">
        
        {/* Floating Close Button (Desktop & Mobile) */}
        <div className="absolute top-4 right-4 z-50 flex gap-2">
            <button 
              onClick={onClose}
              className="bg-white/60 backdrop-blur-xl p-2.5 rounded-full text-gray-800 hover:bg-white hover:text-black transition-all border border-white/50 shadow-sm group"
            >
              <X size={20} className="group-hover:rotate-90 transition-transform duration-300"/>
            </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
            
            {/* Hero Image Section */}
            <div className="relative w-full h-72 md:h-[28rem]">
              <img 
                src={article.imageUrl} 
                alt={article.title} 
                className="w-full h-full object-cover"
              />
              {/* Gradient matches white background at bottom */}
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent" />
              
              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                 <div className="flex items-center gap-3 mb-4 animate-in slide-in-from-bottom-2 duration-500 delay-100">
                    <Badge text={article.category} variant="blue" />
                    <span className="text-xs md:text-sm font-medium text-gray-700 bg-white/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/40 flex items-center shadow-sm">
                      <Clock size={12} className="mr-1.5" />
                      {article.publishedAt}
                    </span>
                 </div>
                 
                 <h1 className="text-3xl md:text-5xl font-bold text-gray-900 leading-tight tracking-tight drop-shadow-sm animate-in slide-in-from-bottom-3 duration-500 delay-200">
                    {article.title}
                 </h1>
              </div>
            </div>

            {/* Content Body */}
            <div className="px-6 md:px-10 pb-20 max-w-3xl mx-auto">
               
               {/* Meta Row */}
               <div className="flex items-center justify-between border-b border-gray-100 pb-6 mb-8 text-sm text-gray-500">
                  <div className="flex items-center gap-2">
                     <span className="font-semibold text-blue-600">{article.source}</span>
                     <span>•</span>
                     <span>5 {t.status.readTime}</span>
                  </div>
                  <div className="flex gap-4">
                     <button className="hover:text-black transition-colors"><Share2 size={18}/></button>
                     <button 
                        onClick={onToggleBookmark}
                        className={`transition-colors duration-300 ${isBookmarked ? 'text-black fill-black' : 'hover:text-black'}`}
                     >
                       <Bookmark size={18} className={isBookmarked ? "fill-black text-black" : ""} />
                     </button>
                  </div>
               </div>

               {/* Summary (Lead Paragraph) */}
               <div className="mb-10 p-6 md:p-8 bg-gray-50 rounded-2xl border border-gray-100">
                 <p className="text-lg md:text-xl text-gray-700 leading-relaxed font-medium">
                   {article.summary}
                 </p>
               </div>
               
               {/* Main Text */}
               <article className="prose prose-lg max-w-none text-gray-600 space-y-6">
                  {(article.content || 'Content not available.')
                    .split('\n')
                    .filter(p => p.trim().length > 0)
                    .map((paragraph, i) => (
                    <p key={i} className="leading-8 md:leading-9 text-[1.05rem] md:text-[1.15rem] font-light tracking-wide text-justify text-gray-800">
                      {paragraph}
                    </p>
                  ))}
               </article>

               {/* Footer Section */}
               <div className="mt-16 pt-10 border-t border-gray-100 text-center">
                  <p className="text-sm text-gray-400 mb-6">{t.appTitle} AI Generated Content</p>
                  <button 
                    onClick={onClose}
                    className="px-8 py-3 bg-gray-100 hover:bg-gray-200 border border-gray-200 rounded-full text-gray-900 transition-colors font-medium"
                  >
                    {t.actions.close}
                  </button>
               </div>
            </div>
        </div>
      </div>
    </div>
  );
};

const NewsList: React.FC<{ 
  articles: NewsArticle[]; 
  onSelect: (a: NewsArticle) => void; 
  title: string;
  t: any;
}> = ({ articles, onSelect, title, t }) => (
  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
    <div className="flex items-center justify-between px-1">
      <h2 className="text-2xl font-bold text-gray-900 tracking-tight">{title}</h2>
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {articles.map((article, idx) => (
        <GlassCard 
          key={article.id} 
          onClick={() => onSelect(article)} 
          className="h-full flex flex-col group overflow-hidden border-white/60 bg-white/70"
        >
          <div className="relative h-52 -mx-6 -mt-6 mb-5 overflow-hidden">
            <img 
              src={article.imageUrl} 
              alt={article.title} 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
            {/* Darker overlay on hover for better text contrast if needed, but mostly clear for light theme */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
            {article.isBreaking && (
              <div className="absolute top-3 left-3">
                <Badge text={t.headers.breaking} variant="red" />
              </div>
            )}
            <div className="absolute bottom-2 right-2 bg-white/90 backdrop-blur-md px-2 py-1 rounded text-[10px] font-bold text-gray-800 shadow-sm">
               {article.source}
            </div>
          </div>
          
          <div className="flex-1 flex flex-col">
            <h3 className="text-lg md:text-xl font-bold mb-3 text-gray-900 leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors">
              {article.title}
            </h3>
            <p className="text-sm text-gray-500 line-clamp-3 mb-5 flex-1 leading-relaxed">
              {article.summary}
            </p>
            
            <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
               <span className="text-xs text-gray-400 font-medium">{article.publishedAt}</span>
               <div className="flex items-center text-blue-600 text-xs font-bold uppercase tracking-wider group-hover:translate-x-1 transition-transform">
                  {t.actions.readMore} <ChevronRight size={14} className="ml-1" />
               </div>
            </div>
          </div>
        </GlassCard>
      ))}
    </div>
  </div>
);

const FeaturedCarousel: React.FC<{ articles: NewsArticle[]; onSelect: (a: NewsArticle) => void; t: any }> = ({ articles, onSelect, t }) => {
  const featured = articles[0]; // Take the first one as hero
  if (!featured) return null;

  return (
    <div className="mb-12 animate-in fade-in duration-700">
      <div 
        onClick={() => onSelect(featured)}
        className="relative w-full h-[450px] md:h-[550px] rounded-[2rem] overflow-hidden cursor-pointer group ring-1 ring-black/5 shadow-2xl shadow-blue-900/10"
      >
        <img 
          src={featured.imageUrl} 
          alt={featured.title} 
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
        />
        {/* Gradients remain dark here because the text over the image is white */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent opacity-60" />

        <div className="absolute bottom-0 left-0 p-6 md:p-12 max-w-4xl w-full">
          <div className="flex items-center gap-3 mb-4 translate-y-4 opacity-0 animate-in slide-in-from-bottom-4 fade-in duration-700 fill-mode-forwards" style={{animationDelay: '100ms'}}>
             <Badge text={t.headers.editorChoice} variant="red" />
             <span className="text-white/90 text-sm font-medium backdrop-blur-md bg-white/20 px-2 py-0.5 rounded border border-white/20">{featured.source}</span>
          </div>
          
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight tracking-tight translate-y-4 opacity-0 animate-in slide-in-from-bottom-4 fade-in duration-700 fill-mode-forwards" style={{animationDelay: '200ms'}}>
             {featured.title}
          </h1>
          
          <p className="text-gray-200 text-lg md:text-xl line-clamp-2 max-w-2xl mb-6 translate-y-4 opacity-0 animate-in slide-in-from-bottom-4 fade-in duration-700 fill-mode-forwards" style={{animationDelay: '300ms'}}>
            {featured.summary}
          </p>

          <div className="translate-y-4 opacity-0 animate-in slide-in-from-bottom-4 fade-in duration-700 fill-mode-forwards" style={{animationDelay: '400ms'}}>
             <span className="inline-flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full font-bold text-sm hover:bg-gray-100 transition-colors shadow-lg">
               {t.actions.readMore} <ChevronRight size={16} />
             </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main App Component ---

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NewsCategory>(NewsCategory.HEADLINES);
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [status, setStatus] = useState<FetchStatus>('idle');
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [language, setLanguage] = useState<Language>('zh'); // Default to Chinese
  
  // Favorites State with LocalStorage
  const [favorites, setFavorites] = useState<NewsArticle[]>(() => {
    try {
      const saved = localStorage.getItem('glassnews_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Persist Favorites
  useEffect(() => {
    localStorage.setItem('glassnews_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleBookmark = useCallback((article: NewsArticle) => {
    setFavorites(prev => {
      const exists = prev.some(a => a.id === article.id);
      if (exists) {
        return prev.filter(a => a.id !== article.id);
      } else {
        return [article, ...prev];
      }
    });
  }, []);
  
  const t = translations[language];

  // Dynamic Background
  const [bgPosition, setBgPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setBgPosition({
        x: (e.clientX / window.innerWidth) * 20,
        y: (e.clientY / window.innerHeight) * 20,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Updated loadData to accept forceRefresh
  const loadData = useCallback(async (category: NewsCategory, lang: Language, query?: string, forceRefresh: boolean = false) => {
    if (category === NewsCategory.FAVORITES) {
      // Data is handled by favorites state, but we set articles for the view to consistency
      // Syncing is handled in the useEffect below
      setStatus('success');
      return;
    }

    setStatus('loading');
    try {
      const data = await fetchNews(category, lang, query, forceRefresh);
      setArticles(data);
      setStatus('success');
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  }, []);

  // Sync Favorites Tab when favorites change
  useEffect(() => {
    if (activeTab === NewsCategory.FAVORITES) {
      setArticles(favorites);
    }
  }, [favorites, activeTab]);

  // Initial Load & Tab/Language Change (No forced refresh)
  useEffect(() => {
    if (activeTab === NewsCategory.SEARCH && !searchQuery) {
      setArticles([]);
      setStatus('idle');
      return;
    }
    if (activeTab === NewsCategory.FAVORITES) {
       setArticles(favorites);
       setStatus('success');
       return;
    }
    loadData(activeTab, language, searchQuery, false);
  }, [activeTab, language, loadData]); // Trigger when language changes

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      loadData(NewsCategory.SEARCH, language, searchQuery, false);
    }
  };

  const navItems = [
    { id: NewsCategory.HEADLINES, icon: Home, label: t.nav.today },
    { id: NewsCategory.DOMESTIC, icon: Globe, label: t.nav.domestic },
    { id: NewsCategory.INTERNATIONAL, icon: Globe, label: t.nav.international },
    { id: NewsCategory.SEARCH, icon: Search, label: t.nav.search },
    { id: NewsCategory.FAVORITES, icon: Heart, label: t.nav.favorites },
  ];

  return (
    <div className="min-h-screen relative bg-[#F8FAFC] text-gray-900 selection:bg-blue-100 font-sans">
      
      {/* Dynamic Background Blobs - Light Mode Pastels */}
      <div 
        className="fixed inset-0 pointer-events-none transition-transform duration-1000 ease-out z-0 overflow-hidden opacity-60"
        style={{ transform: `translate(${bgPosition.x}px, ${bgPosition.y}px)` }}
      >
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-purple-200/50 rounded-full blur-[100px] mix-blend-multiply" />
        <div className="absolute top-[30%] right-[-10%] w-[700px] h-[700px] bg-blue-200/50 rounded-full blur-[100px] mix-blend-multiply" />
        <div className="absolute bottom-[-10%] left-[20%] w-[600px] h-[600px] bg-indigo-200/50 rounded-full blur-[100px] mix-blend-multiply" />
      </div>

      <div className="relative z-10 flex flex-col md:flex-row min-h-screen max-w-[1600px] mx-auto">
        
        {/* Sidebar (Desktop) / Hidden on Mobile */}
        <aside className="hidden md:flex flex-col w-72 p-6 glass-panel border-r border-white/40 m-6 rounded-[2rem] h-[calc(100vh-3rem)] sticky top-6 bg-white/50">
          <div className="flex items-center justify-between mb-12 px-2 pt-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-black text-white rounded-xl flex items-center justify-center shadow-lg shadow-black/10">
                <Newspaper size={20} />
              </div>
              <span className="text-xl font-bold tracking-tight text-gray-900">{t.appTitle}</span>
            </div>
          </div>

          <div className="mb-8 px-2">
            <div className="flex items-center justify-between text-xs text-gray-500 font-medium mb-3 uppercase tracking-wider px-2">
               Language
            </div>
            <LanguageToggle current={language} onToggle={setLanguage} />
          </div>

          <div className="flex items-center justify-between text-xs text-gray-500 font-medium mb-2 uppercase tracking-wider px-4">
             Menu
          </div>
          <nav className="flex-1 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group ${
                  activeTab === item.id 
                    ? 'bg-black text-white shadow-xl shadow-black/5 font-semibold scale-100' 
                    : 'text-gray-500 hover:bg-white hover:text-black hover:scale-[1.02] hover:shadow-sm'
                }`}
              >
                <item.icon size={20} className={activeTab === item.id ? 'text-white' : 'text-gray-400 group-hover:text-black'} />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-gray-200/50">
             <div className="text-xs text-gray-400 text-center font-medium">
               {t.status.updated}: {new Date().toLocaleTimeString(language === 'zh' ? 'zh-CN' : 'en-US', { hour: '2-digit', minute: '2-digit'})}
             </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-10 pb-28 md:pb-10 overflow-x-hidden">
          
          {/* Mobile Header */}
          <header className="md:hidden flex justify-between items-center mb-6 sticky top-0 z-40 glass-tab -mx-4 px-4 py-4 rounded-b-3xl shadow-lg shadow-gray-200/50">
             <div className="flex items-center gap-2">
                <div className="w-9 h-9 bg-black text-white rounded-xl flex items-center justify-center">
                  <Newspaper size={18} />
                </div>
                <span className="font-bold text-lg tracking-tight text-gray-900">{t.appTitle}</span>
             </div>
             <div className="flex items-center gap-3">
               <LanguageToggle current={language} onToggle={setLanguage} />
               <button 
                // Passed true to forceRefresh
                onClick={() => loadData(activeTab, language, searchQuery, true)} 
                className="p-2.5 bg-white rounded-full text-gray-600 active:scale-95 transition-all shadow-sm border border-gray-100"
               >
                 <RefreshCw size={18} className={status === 'loading' ? 'animate-spin' : ''} />
               </button>
             </div>
          </header>

          {/* Desktop Header Actions */}
          <div className="hidden md:flex justify-end mb-8">
             <button 
               // Passed true to forceRefresh
               onClick={() => loadData(activeTab, language, searchQuery, true)}
               className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/60 border border-white hover:bg-white transition-colors text-sm font-medium backdrop-blur-md shadow-sm text-gray-700 active:scale-95"
             >
               <RefreshCw size={14} className={status === 'loading' ? 'animate-spin' : ''} />
               {t.actions.refresh}
             </button>
          </div>

          {/* Search View */}
          {activeTab === NewsCategory.SEARCH && (
            <div className="max-w-2xl mx-auto mb-12 animate-in slide-in-from-bottom-4 fade-in duration-500">
              <h1 className="text-4xl font-bold mb-8 text-center tracking-tight text-gray-900">{t.headers.discover}</h1>
              <form onSubmit={handleSearch} className="relative group">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors" size={22} />
                <input
                  type="text"
                  placeholder={t.placeholders.search}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-gray-200/80 rounded-full py-5 pl-14 pr-6 text-gray-900 text-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-gray-300 transition-all shadow-lg shadow-gray-200/50"
                />
              </form>
            </div>
          )}

          {/* Content States */}
          {status === 'loading' ? (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {[1,2,3,4,5,6,7,8,9,10,11,12].map(i => <SkeletonCard key={i} />)}
             </div>
          ) : status === 'error' ? (
            <div className="flex flex-col items-center justify-center py-32 text-center animate-in fade-in">
              <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-6 border border-red-100">
                <Globe size={40} className="text-red-400" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-gray-900">{t.status.error}</h3>
              <p className="text-gray-500 mb-8 max-w-md mx-auto leading-relaxed">{t.status.errorDesc}</p>
              <button 
                // Passed true to forceRefresh on error retry too
                onClick={() => loadData(activeTab, language, searchQuery, true)} 
                className="px-8 py-3 bg-black text-white rounded-full font-bold hover:bg-gray-800 transition-colors shadow-lg shadow-black/20"
              >
                {t.actions.tryAgain}
              </button>
            </div>
          ) : (
            <>
              {activeTab === NewsCategory.HEADLINES && articles.length > 0 && (
                 <FeaturedCarousel articles={articles} onSelect={setSelectedArticle} t={t} />
              )}
              
              <NewsList 
                title={
                  activeTab === NewsCategory.HEADLINES ? t.headers.latest : 
                  activeTab === NewsCategory.SEARCH ? `${t.headers.results} "${searchQuery}"` : 
                  activeTab === NewsCategory.FAVORITES ? t.headers.favorites :
                  navItems.find(n => n.id === activeTab)?.label || activeTab
                }
                articles={activeTab === NewsCategory.HEADLINES ? articles.slice(1) : articles} 
                onSelect={setSelectedArticle}
                t={t}
              />
              
              {articles.length === 0 && status === 'success' && (
                <div className="text-center py-32 text-gray-400 animate-in fade-in">
                  {activeTab === NewsCategory.FAVORITES ? (
                     <>
                        <Heart size={48} className="mx-auto mb-4 text-gray-300" />
                        <p className="text-lg text-gray-500">{t.status.noFavorites}</p>
                     </>
                  ) : (
                     <p className="text-lg">{t.status.noData}</p>
                  )}
                </div>
              )}
            </>
          )}
        </main>

        {/* Mobile Tab Bar */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 glass-tab px-4 py-3 flex justify-around items-center z-50 pb-safe">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all duration-300 ${
                activeTab === item.id ? 'text-black bg-black/5' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <item.icon size={20} strokeWidth={activeTab === item.id ? 2.5 : 2} />
              <span className="text-[9px] font-medium tracking-wide">{item.label}</span>
            </button>
          ))}
        </div>

      </div>

      {/* Article Modal */}
      {selectedArticle && (
        <ArticleDetail 
          article={selectedArticle} 
          onClose={() => setSelectedArticle(null)}
          t={t}
          isBookmarked={favorites.some(f => f.id === selectedArticle.id)}
          onToggleBookmark={() => toggleBookmark(selectedArticle)}
        />
      )}
    </div>
  );
};

export default App;