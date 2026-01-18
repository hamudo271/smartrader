"use client";

import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { NewsItem } from '../../types';
import { format } from 'date-fns';

export default function MajorNewsWidget() {
    const [news, setNews] = useState<NewsItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNews = async () => {
            try {
                // Ideally we'd have a specific "major" news endpoint, but using general news for now
                const data = await api.getNews();
                setNews(data.slice(0, 5));
            } catch (error) {
                console.error("Failed to fetch major news", error);
            } finally {
                setLoading(false);
            }
        };
        fetchNews();

        // Poll every 60 seconds
        const interval = setInterval(fetchNews, 60000);
        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return (
            <div className="bg-white dark:bg-[#1e1e20] rounded-xl shadow-sm border border-slate-100 dark:border-zinc-800 p-5 space-y-4">
                <div className="h-5 w-32 bg-gray-100 dark:bg-zinc-800 rounded animate-pulse"></div>
                {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="h-4 w-full bg-gray-50 dark:bg-zinc-900 rounded animate-pulse"></div>
                ))}
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-[#1e1e20] rounded-xl shadow-sm border border-slate-100 dark:border-zinc-800 overflow-hidden">
            <div className="p-5 border-b border-slate-50 dark:border-zinc-800 flex justify-between items-baseline">
                <h3 className="font-bold text-gray-900 dark:text-gray-100">실시간 주요 뉴스</h3>
                <span className="text-xs text-gray-400">
                    오늘 {format(new Date(), 'HH:mm')} 기준
                </span>
            </div>

            <div className="p-2">
                {news.map((item, index) => (
                    <div
                        key={item.id}
                        className="group flex gap-3 p-3 hover:bg-gray-50 dark:hover:bg-zinc-800/50 rounded-lg cursor-pointer transition-colors"
                    >
                        <span className="flex-shrink-0 flex items-center justify-center w-5 h-6 text-lg font-bold text-blue-600 font-mono">
                            {index + 1}
                        </span>
                        <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-blue-600 transition-colors line-clamp-2 leading-relaxed">
                            {item.title}
                        </span>
                    </div>
                ))}
            </div>

            <div className="px-5 py-3 border-t border-slate-50 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900/30">
                <button className="text-xs font-semibold text-gray-500 hover:text-blue-600 flex items-center gap-1 transition-colors">
                    전체보기 &rarr;
                </button>
            </div>
        </div>
    );
}
