import { GoogleGenAI, Type } from "@google/genai";
import { NewsArticle, NewsCategory, Language } from "../types";

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY as string });

const CACHE_KEY_PREFIX = 'glassnews_cache_';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

// Helper to get cached data
const getCachedData = (key: string): NewsArticle[] | null => {
  const cached = localStorage.getItem(key);
  if (!cached) return null;
  
  try {
    const parsed = JSON.parse(cached);
    if (Date.now() - parsed.timestamp < CACHE_DURATION) {
      return parsed.articles;
    }
  } catch (e) {
    console.error("Cache parse error", e);
  }
  return null;
};

// Helper to set cache
const setCachedData = (key: string, articles: NewsArticle[]) => {
  localStorage.setItem(key, JSON.stringify({
    timestamp: Date.now(),
    articles
  }));
};

export const fetchNews = async (category: NewsCategory, language: Language, query?: string, forceRefresh: boolean = false): Promise<NewsArticle[]> => {
  // Include language in cache key so switching languages refreshes data
  const cacheKey = `${CACHE_KEY_PREFIX}${language}_${category}_${query || ''}`;
  
  // Return cached data if valid, we aren't searching, and forced refresh is not requested
  if (category !== NewsCategory.SEARCH && !forceRefresh) {
    const cached = getCachedData(cacheKey);
    if (cached) {
      console.log(`Returning cached data for ${category} [${language}]`);
      return cached;
    }
  }

  const model = "gemini-2.5-flash";
  const langInstruction = language === 'zh' 
    ? "Generate the content strictly in Simplified Chinese (zh-CN)." 
    : "Generate the content in English.";

  let prompt = "";
  if (category === NewsCategory.SEARCH && query) {
    prompt = `Generate 12 realistic news articles about "${query}". ${langInstruction}`;
  } else if (category === NewsCategory.DOMESTIC) {
    prompt = language === 'zh' 
      ? "Generate 12 realistic breaking domestic (China) news articles focusing on technology, economy, and society. In Simplified Chinese."
      : "Generate 12 realistic breaking domestic news articles focusing on technology, economy, and society. In English.";
  } else if (category === NewsCategory.INTERNATIONAL) {
    prompt = `Generate 12 realistic international news articles covering global politics, environment, and major events. ${langInstruction}`;
  } else {
    prompt = `Generate 11 trending global headline news articles and 1 'Editor's Choice' detailed feature. ${langInstruction}`;
  }

  const systemInstruction = `
    You are a professional news aggregator API. 
    You must output strictly JSON.
    Create realistic, high-quality news content based on the request.
    ${langInstruction}
    The "imageUrl" should be a keyword suitable for a placeholder image service (e.g. 'city', 'tech', 'nature', 'meeting').
    "source" should be reputable names.
    Dates should be very recent.
    IMPORTANT: You must provide a "content" field with at least 3 detailed paragraphs for every article.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              content: { type: Type.STRING, description: "A detailed 3-paragraph body of the news article." },
              category: { type: Type.STRING },
              source: { type: Type.STRING },
              imageUrl: { type: Type.STRING },
              publishedAt: { type: Type.STRING },
              isBreaking: { type: Type.BOOLEAN }
            },
            required: ["id", "title", "summary", "content", "category", "source", "imageUrl", "publishedAt"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No data returned from Gemini");

    const articles: NewsArticle[] = JSON.parse(text);
    
    // Post-process images to be actual URLs
    const processedArticles = articles.map((art, index) => ({
      ...art,
      // Ensure content is not empty
      content: art.content || art.summary || "Content unavailable.",
      // Use a consistent random seed for the image based on ID or index to prevent flickering
      imageUrl: `https://picsum.photos/seed/${art.id || index}/800/600` 
    }));

    setCachedData(cacheKey, processedArticles);
    return processedArticles;

  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback if API fails
    const cached = getCachedData(cacheKey);
    if (cached) return cached;
    throw error;
  }
};