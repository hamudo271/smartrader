"use client";

import { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { NewsItem } from '../../types';
import { ChevronRight, Search, Menu } from 'lucide-react';

export default function NewsTicker() {
    const [news, setNews] = useState<NewsItem[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNews = async () => {
            try {
                const data = await api.getNews();
                // Take top 5 for ticker
                setNews(data.slice(0, 5));
            } catch (error) {
                console.error("Failed to fetch news for ticker", error);
            } finally {
                setLoading(false);
            }
        };
        fetchNews();

        // Poll every 60 seconds
        const interval = setInterval(fetchNews, 60000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (news.length === 0) return;
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % news.length);
        }, 5000); // 5 seconds per slide
        return () => clearInterval(interval);
    }, [news]);

    if (loading || news.length === 0) return null;

    const currentNews = news[currentIndex];

    return (
        <div className="w-full bg-white dark:bg-[#1e1e20] border-b border-gray-100 dark:border-zinc-800">
            <div className="container mx-auto px-4 h-12 flex items-center justify-between">

                {/* Left: Ticker Content */}
                <div className="flex-1 flex items-center overflow-hidden mr-4">
                    <span className="flex-shrink-0 text-[11px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded mr-3">
                        이슈
                    </span>
                    <div className="flex-1 relative h-6 overflow-hidden group cursor-pointer">
                        <div
                            key={currentIndex}
                            className="absolute w-full animate-fade-in-up"
                        >
                            <span className="text-sm text-gray-700 dark:text-gray-200 truncate block hover:text-blue-600 transition-colors">
                                {currentIndex + 1}. {currentNews.title}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-3 text-gray-400">
                    <div className="hidden sm:flex items-center text-xs gap-4">
                        <span className="cursor-pointer hover:text-blue-600">로그인</span>
                        <span className="h-3 w-px bg-gray-200 dark:bg-zinc-700"></span>
                        <span className="cursor-pointer hover:text-blue-600">회원가입</span>
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-up {
                    animation: fadeInUp 0.5s ease-out forwards;
                }
            `}</style>
        </div>
    );
}
