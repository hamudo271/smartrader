"use client";

import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { NewsItem } from '../../types';
import { Clock, Share2, MessageCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function NewsFeed() {
    const [news, setNews] = useState<NewsItem[]>([]);
    const [filteredNews, setFilteredNews] = useState<NewsItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNews = async () => {
            try {
                const data = await api.getNews();
                setNews(data);
                setFilteredNews(data);
            } catch (error) {
                console.error("Failed to fetch news", error);
            } finally {
                setLoading(false);
            }
        };
        fetchNews();

        // Listen for search events from Header
        const handleSearch = (e: CustomEvent) => {
            const query = e.detail.toLowerCase();
            if (!query) {
                setFilteredNews(news);
            } else {
                setFilteredNews(news.filter(item =>
                    item.title.toLowerCase().includes(query) ||
                    item.summary?.toLowerCase().includes(query) ||
                    item.relatedCoins?.some(coin => coin.toLowerCase().includes(query))
                ));
            }
        };

        window.addEventListener('news-search', handleSearch as EventListener);
        return () => window.removeEventListener('news-search', handleSearch as EventListener);
    }, [news]); // Re-bind listener when news data updates to keep closure fresh? No, filter relies on 'news' which needs to be fresh. Better approach below.

    // Better effect separation
    useEffect(() => {
        const handleSearch = (e: CustomEvent) => {
            const query = e.detail.toLowerCase();
            if (!query) {
                setFilteredNews(news);
            } else {
                setFilteredNews(news.filter(item =>
                    item.title.toLowerCase().includes(query) ||
                    item.summary?.toLowerCase().includes(query) ||
                    item.relatedCoins?.some(coin => coin.toLowerCase().includes(query))
                ));
            }
        };
        window.addEventListener('news-search', handleSearch as EventListener);
        return () => window.removeEventListener('news-search', handleSearch as EventListener);
    }, [news]);

    if (loading) {
        return (
            <div className="space-y-4 p-4">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse flex gap-4">
                        <div className="w-12 h-4 bg-gray-200 rounded"></div>
                        <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                            <div className="h-3 bg-gray-200 rounded w-full"></div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="divide-y divide-gray-100 dark:divide-zinc-800">
            {filteredNews.map((item) => (
                <div key={item.id} className="group p-4 hover:bg-blue-50/30 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer">
                    <div className="flex gap-4">
                        {/* Timestamp */}
                        <div className="flex flex-col items-center min-w-[50px] pt-1">
                            <span className="text-sm font-bold text-gray-400 group-hover:text-coinness-blue transition-colors">
                                {format(new Date(item.publishedAt), 'HH:mm')}
                            </span>
                            <div className="h-full w-px bg-gray-100 dark:bg-zinc-800 my-2 group-last:hidden relative">
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-gray-200 group-hover:bg-coinness-blue transition-colors"></div>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 space-y-2">
                            <h3 className="font-bold text-[15px] leading-snug text-gray-900 dark:text-gray-100 group-hover:text-coinness-blue transition-colors">
                                {item.title}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 leading-relaxed">
                                {item.summary || item.content}
                            </p>

                            <div className="flex items-center gap-3 mt-2">
                                {item.relatedCoins?.map(coin => (
                                    <span key={coin} className="text-xs font-bold text-coinness-blue bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded">
                                        #{coin}
                                    </span>
                                ))}
                                <div className="flex-1"></div>
                                <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                                    <Share2 size={14} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
