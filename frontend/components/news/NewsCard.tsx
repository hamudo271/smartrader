import { NewsItem } from '../../types';
import { ExternalLink, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ko } from 'date-fns/locale';

interface NewsCardProps {
    news: NewsItem;
}

export default function NewsCard({ news }: NewsCardProps) {
    const timeAgo = formatDistanceToNow(new Date(news.pubDate), { addSuffix: true, locale: ko });

    return (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                    <span className="text-xl">{news.icon}</span>
                    <span className="font-semibold text-sm text-zinc-600 dark:text-zinc-400">{news.source}</span>
                </div>
                <span className="text-xs text-zinc-500 flex items-center gap-1">
                    <Clock size={12} />
                    {timeAgo}
                </span>
            </div>

            <a href={news.link} target="_blank" rel="noopener noreferrer" className="group">
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {news.title}
                </h3>
            </a>

            <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                {news.summary}
            </p>

            <div className="mt-3 flex justify-end">
                <a href={news.link} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:text-blue-600 flex items-center gap-1">
                    Read More <ExternalLink size={12} />
                </a>
            </div>
        </div>
    );
}
