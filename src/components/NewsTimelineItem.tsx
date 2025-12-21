import React from 'react';
import { Clock, Globe } from 'lucide-react';
import type { NewsArticle } from '../types';

interface NewsTimelineItemProps {
  article: NewsArticle;
}

const timeAgo = (timestamp: number) => {
  const seconds = Math.floor((new Date().getTime() / 1000) - timestamp);
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return Math.floor(seconds / 60) + "m ago";
  if (seconds < 86400) return Math.floor(seconds / 3600) + "h ago";
  return Math.floor(seconds / 86400) + "d ago";
};

export const NewsTimelineItem = ({ article }: NewsTimelineItemProps) => {
  return (
    <div className="relative pl-6 pb-2 group">
      <div className="absolute left-[-5px] top-1.5 w-2.5 h-2.5 rounded-full bg-gray-200 dark:bg-gray-700 border-2 border-white dark:border-gray-800 group-hover:bg-indigo-500 group-hover:scale-110 transition-all"></div>

      <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1 flex items-center gap-1.5">
        <Clock size={10} />
        {timeAgo(article.published_on)}
      </div>

      <div className="mb-3">
        <a href={article.url} target="_blank" rel="noopener noreferrer" className="block group/news-link">
          <h5 className="font-bold text-gray-900 dark:text-white group-hover/news-link:text-indigo-600 dark:group-hover/news-link:text-indigo-400 transition-colors leading-snug text-sm">
            {article.title}
          </h5>
          <p className="text-gray-500 dark:text-gray-400 mt-1.5 text-xs leading-relaxed line-clamp-2 overflow-hidden">
            {article.body}
          </p>
        </a>
      </div>

      <div className="flex items-center">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 border border-gray-100 dark:border-gray-800 uppercase tracking-wider">
          {article.source_info.img ? (
            <img src={article.source_info.img} alt="" className="w-3 h-3 rounded-full" />
          ) : (
            <Globe size={10} className="text-indigo-500" />
          )}
          {article.source_info.name}
        </span>
      </div>
    </div>
  );
};

