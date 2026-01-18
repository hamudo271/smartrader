"use client";

import Link from 'next/link';
import { Search, User, Moon, Sun, Menu, Bell } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';

export default function Header() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const { user, logout } = useAuth();

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <header className="sticky top-0 z-50 w-full border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-black/80 backdrop-blur-md">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-8">
                    <a href="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                            Smart Trader
                        </span>
                    </a>

                    <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
                        <a href="#" className="text-zinc-900 dark:text-zinc-50 hover:text-blue-600">속보</a>
                        <a href="#" className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50">시장</a>
                        <a href="#" className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50">라이브</a>
                        <a href="#" className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50">커뮤니티</a>
                    </nav>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative hidden md:block group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search size={16} className="text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                        </div>
                        <input
                            type="text"
                            placeholder="티커, 뉴스 검색..."
                            className="bg-gray-100 dark:bg-zinc-800 text-sm rounded-full pl-10 pr-4 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white dark:focus:bg-black transition-all w-48 focus:w-64"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    window.dispatchEvent(new CustomEvent('news-search', { detail: e.currentTarget.value }));
                                }
                            }}
                        />
                    </div>

                    <button
                        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                        className="p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50 scale-95 hover:scale-100 transition-transform"
                    >
                        {mounted && theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
                    </button>

                    <button className="p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50 scale-95 hover:scale-100 transition-transform relative">
                        <Bell size={20} />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
                    </button>
                    <button className="md:hidden p-2 text-zinc-500 hover:text-zinc-900">
                        <Menu size={20} />
                    </button>

                    {user ? (
                        <div className="flex items-center gap-3 relative group">
                            <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-200 cursor-pointer">
                                {user.nickname}
                            </span>
                            <div className="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-zinc-900 rounded-xl shadow-lg border border-zinc-200 dark:border-zinc-800 overflow-hidden hidden group-hover:block">
                                <Link
                                    href="/mypage"
                                    className="block px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                                >
                                    마이페이지
                                </Link>
                                <button
                                    onClick={logout}
                                    className="w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                                >
                                    로그아웃
                                </button>
                            </div>
                        </div>
                    ) : (
                        <Link href="/login" className="hidden md:block bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-2 rounded-full text-sm font-semibold hover:opacity-90 transition-opacity">
                            로그인
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
}
