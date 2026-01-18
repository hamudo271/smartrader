"use client";

import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { FearGreedData } from '../../types';
import { Loader2 } from 'lucide-react';

export default function FearGreedWidget() {
    const [data, setData] = useState<FearGreedData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const result = await api.getFearGreedIndex();
                setData(result);
            } catch (error) {
                console.error("Failed to fetch F&G Index", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-6 flex justify-center items-center h-[300px]">
                <Loader2 className="animate-spin text-zinc-400" size={32} />
            </div>
        );
    }

    if (!data) return null;

    // Calculate rotation: 0 -> -90deg, 50 -> 0deg, 100 -> 90deg
    const rotation = (data.value / 100) * 180 - 90;

    // Color based on value
    const getColor = (val: number) => {
        if (val <= 25) return "#ef4444"; // Extreme Fear (Red)
        if (val <= 45) return "#f97316"; // Fear (Orange)
        if (val <= 55) return "#eab308"; // Neutral (Yellow)
        if (val <= 75) return "#84cc16"; // Greed (Lime)
        return "#22c55e"; // Extreme Greed (Green)
    };

    const color = getColor(data.value);

    const getClassificationKr = (classification: string) => {
        const map: Record<string, string> = {
            "Extreme Fear": "매우 공포",
            "Fear": "공포",
            "Neutral": "중립",
            "Greed": "탐욕",
            "Extreme Greed": "매우 탐욕"
        };
        return map[classification] || classification;
    };

    return (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-6">
            <h3 className="font-bold text-lg mb-6 dark:text-white flex items-center justify-between">
                공포 & 탐욕 지수
                <span className="text-xs font-normal text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded-md">
                    다음 업데이트: 12시간 후
                </span>
            </h3>

            <div className="relative flex flex-col items-center justify-center">
                {/* SVG Gauge */}
                <div className="relative w-64 h-32 overflow-hidden mb-4">
                    <svg viewBox="0 0 200 100" className="w-full h-full">
                        {/* Background Arc */}
                        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#e5e7eb" strokeWidth="20" className="dark:stroke-zinc-800" />

                        {/* Colored Gradient Arc segments (simplified for visual appeal) */}
                        <path d="M 20 100 A 80 80 0 0 1 65 37" fill="none" stroke="#ef4444" strokeWidth="20" strokeOpacity="0.2" />
                        <path d="M 65 37 A 80 80 0 0 1 135 37" fill="none" stroke="#eab308" strokeWidth="20" strokeOpacity="0.2" />
                        <path d="M 135 37 A 80 80 0 0 1 180 100" fill="none" stroke="#22c55e" strokeWidth="20" strokeOpacity="0.2" />

                        {/* Needle */}
                        <g style={{ transform: `rotate(${rotation}deg)`, transformOrigin: "100px 100px", transition: "transform 1s cubic-bezier(0.4, 0, 0.2, 1)" }}>
                            <path d="M 100 100 L 100 20" stroke={color} strokeWidth="4" strokeLinecap="round" />
                            <circle cx="100" cy="100" r="6" fill={color} />
                        </g>
                    </svg>

                    {/* Labels */}
                    <div className="absolute bottom-0 left-2 text-xs font-bold text-red-500">공포</div>
                    <div className="absolute bottom-0 right-2 text-xs font-bold text-green-500">탐욕</div>
                </div>

                {/* Value Display */}
                <div className="text-center mt-[-20px] relative z-10">
                    <div className="text-4xl font-black transition-colors duration-300" style={{ color }}>
                        {data.value}
                    </div>
                    <div className="text-sm font-medium text-zinc-500 mt-1 uppercase tracking-wide">
                        {getClassificationKr(data.value_classification)}
                    </div>
                </div>
            </div>
        </div>
    );
}
