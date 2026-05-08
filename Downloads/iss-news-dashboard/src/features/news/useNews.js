import { useState, useEffect } from 'react';

const NEWS_CACHE = 'space_news_cache';
const CACHE_TTL = 10 * 60 * 1000; // 10 mins

export function useNews() {
  const [newsList, setNewsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const fetchGlobalNews = async (force = false) => {
    try {
      setIsLoading(true);
      setFetchError(null);

      if (!force) {
        const cachedStr = localStorage.getItem(NEWS_CACHE);
        if (cachedStr) {
          const { data, ts } = JSON.parse(cachedStr);
          if (Date.now() - ts < CACHE_TTL) {
            setNewsList(data);
            setIsLoading(false);
            return;
          }
        }
      }

      const apiKey = import.meta.env.VITE_NEWS_API_KEY;
      if (!apiKey) {
        throw new Error("News API Key missing in environment");
      }

      const res = await fetch(`https://newsdata.io/api/1/latest?apikey=${apiKey}&language=en&q=space OR NASA OR ISS`);
      const data = await res.json();

      if (data.status === 'success') {
        const parsed = data.results.map((item, idx) => ({
          id: item.article_id || `news-${idx}`,
          title: item.title,
          excerpt: item.description || item.content || 'No description available.',
          source: item.source_id || 'Global Feed',
          category: (item.category && item.category.length) ? item.category[0] : 'Space',
          author: item.creator ? item.creator.join(', ') : 'Unknown Agent',
          timestamp: new Date(item.pubDate),
          url: item.link,
          thumbnail: item.image_url
        })).slice(0, 12); 

        setNewsList(parsed);
        localStorage.setItem(NEWS_CACHE, JSON.stringify({ data: parsed, ts: Date.now() }));
      } else {
         throw new Error(data.results?.message || "Transmission Failure");
      }
    } catch (err) {
      console.error(err);
      setFetchError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGlobalNews();
  }, []);

  return { newsList, isLoading, fetchError, fetchGlobalNews };
}
