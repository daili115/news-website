export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content: string; // Full content simulated
  category: string;
  source: string;
  imageUrl: string;
  publishedAt: string;
  isBreaking?: boolean;
}

export enum NewsCategory {
  HEADLINES = 'Headlines',
  DOMESTIC = 'Domestic',
  INTERNATIONAL = 'International',
  SEARCH = 'Search',
  FAVORITES = 'Favorites'
}

export type FetchStatus = 'idle' | 'loading' | 'success' | 'error';

export type Language = 'en' | 'zh';

export interface CacheData {
  timestamp: number;
  articles: NewsArticle[];
}