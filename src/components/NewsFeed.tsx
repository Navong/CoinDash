import React, { useEffect, useState } from 'react';
import { Newspaper, ArrowRight } from 'lucide-react';
import { fetchCoinNews } from '../api/cryptoApi';
import { NewsTimelineItem } from './NewsTimelineItem';
import type { NewsArticle } from '../types';

interface NewsFeedProps {
  news: NewsArticle[];
  coinName: string;
  isLoading: boolean;
  symbol?: string;
}

export const NewsFeed = ({ news, coinName, isLoading, symbol }: NewsFeedProps) => {
  const [accumulatedNews, setAccumulatedNews] = useState<NewsArticle[]>([]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  // Reset accumulated news when news prop changes (coin switch)
  useEffect(() => {
    if (news && news.length > 0) {
      setAccumulatedNews(news);
      setHasMore(true);
    } else {
      setAccumulatedNews([]);
      setHasMore(false);
    }
  }, [news]);

  const handleLoadMore = async () => {
    if (!symbol || isLoadingMore || !hasMore) return;

    setIsLoadingMore(true);
    try {
      // Fetch next 5 items
      const nextNews = await fetchCoinNews(symbol, 5);

      if (nextNews && nextNews.length > 0) {
        // Deduplicate by article ID
        const existingIds = new Set(accumulatedNews.map(a => a.id));
        const newArticles = nextNews.filter(a => !existingIds.has(a.id));

        if (newArticles.length > 0) {
          setAccumulatedNews(prev => [...prev, ...newArticles]);
        } else {
          // No new articles, might have reached the end
          setHasMore(false);
        }
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Failed to load more news:', error);
      setHasMore(false);
    } finally {
      setIsLoadingMore(false);
    }
  };

  if (isLoading && accumulatedNews.length === 0) {
    return (
      <div className="bg-white dark:bg-[#0f111a] rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-800 space-y-6">
        <div className="h-6 w-1/3 bg-gray-100 dark:bg-gray-800 rounded animate-pulse"></div>
        <div className="space-y-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex gap-4">
              <div className="h-full w-0.5 bg-gray-100 dark:bg-gray-800"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/4 bg-gray-100 dark:bg-gray-800 rounded animate-pulse"></div>
                <div className="h-4 w-full bg-gray-100 dark:bg-gray-800 rounded animate-pulse"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (accumulatedNews.length === 0) {
    return (
      <div className="bg-white dark:bg-[#0f111a] rounded-2xl p-8 shadow-sm border border-gray-200 dark:border-gray-800 text-center">
        <Newspaper className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
        <p className="text-gray-500 dark:text-gray-400">No recent news for {coinName}</p>
      </div>
    );
  }

  const grouped: Record<string, NewsArticle[]> = {};
  accumulatedNews.forEach(article => {
    const date = new Date(article.published_on * 1000);
    let key = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const today = new Date().toDateString();
    if (date.toDateString() === today) key = 'Today';

    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(article);
  });

  return (
    <div className="bg-white dark:bg-[#0f111a] rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-800">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
        Recent Intelligence
        <Newspaper size={18} className="text-indigo-500" />
      </h3>

      <div className="space-y-8">
        {Object.entries(grouped).map(([label, articles]) => (
          <div key={label}>
            <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500 mb-4">{label}</h4>
            <div className="relative border-l-2 border-gray-100 dark:border-gray-800 ml-1.5 space-y-8 pb-1">
              {articles.map(article => (
                <NewsTimelineItem key={article.id} article={article} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {hasMore && (
        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800">
          <div className="flex justify-center">
            <button
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              className="group inline-flex items-center gap-2 text-gray-900 dark:text-white hover:text-gray-700 dark:hover:text-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
            >
              {isLoadingMore ? 'Loading...' : 'Read More Intelligence'}
              {!isLoadingMore && <ArrowRight size={14} className="transition-transform group-hover:translate-x-1 text-gray-900 dark:text-white" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

