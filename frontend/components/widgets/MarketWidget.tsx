"use client";

import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { MarketData } from '../../types';
import { TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import { wsClient } from '../../lib/websocket';

export default function MarketWidget() {
    const [data, setData] = useState<MarketData | null>(null);
    const [tab, setTab] = useState<'gainers' | 'losers'>('gainers');
    const [loading, setLoading] = useState(true);

    const fetchMarket = async () => {
        setLoading(true);
        try {
            const result = await api.getMarketData();
            setData(result);
        } catch (error) {
            console.error("Failed to fetch market data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMarket();
    }, []);

    // Subscribe to live prices for visible items
    useEffect(() => {
        if (!data) return;

        const currentList = data[tab];
        // Only top 5 items
        const symbols = currentList.map(item => item.coin);

        const unsubs = symbols.map(symbol => {
            return wsClient.subscribe(symbol, (liveData) => {
                setData(prev => {
                    if (!prev) return null;
                    const newList = prev[tab].map(item => {
                        if (item.coin === symbol) {
                            return {
                                ...item,
                                price: liveData.price,
                                change: liveData.change
                            };
                        }
                        return item;
                    });
                    return { ...prev, [tab]: newList };
                });
            });
        });

        return () => unsubs.forEach(unsub => unsub());
    }, [data, tab]);

    const list = data ? data[tab] : [];

    return (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg flex items-center gap-2 dark:text-white">
                    {tab === 'gainers' ? <TrendingUp className="text-green-500" /> : <TrendingDown className="text-red-500" />}
                    시장 주도 코인
                </h3>
                <button onClick={fetchMarket} className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
                    <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                </button>
            </div>

            <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-lg mb-4">
                <button
                    onClick={() => setTab('gainers')}
                    className={`flex-1 text-sm font-medium py-1.5 rounded-md transition-all ${tab === 'gainers' ? 'bg-white dark:bg-zinc-700 shadow-sm text-green-600' : 'text-zinc-500 hover:text-zinc-700'
                        }`}
                >
                    급등 코인
                </button>
                <button
                    onClick={() => setTab('losers')}
                    className={`flex-1 text-sm font-medium py-1.5 rounded-md transition-all ${tab === 'losers' ? 'bg-white dark:bg-zinc-700 shadow-sm text-red-600' : 'text-zinc-500 hover:text-zinc-700'
                        }`}
                >
                    급락 코인
                </button>
            </div>

            <div className="space-y-3">
                {list.map((item) => (
                    <div key={item.coin} className="flex items-center justify-between group cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800 p-2 rounded-md transition-colors">
                        <div className="flex items-center gap-3">
                            <span className="text-xs font-bold text-zinc-400 w-4">{item.rank}</span>
                            <img src={item.image} alt={item.coin} className="w-6 h-6 rounded-full" />
                            <div>
                                <div className="font-bold text-sm dark:text-white">{item.coin}</div>
                                <div className="text-xs text-zinc-500">가격</div>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-sm font-medium dark:text-white transition-colors duration-300">
                                ${item.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
                            </div>
                            <div className={`text-xs font-bold ${item.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                {item.change >= 0 ? '+' : ''}{item.change.toFixed(2)}%
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
