"use client";

import dynamic from 'next/dynamic';

const ChartWidget = dynamic(() => import('./TradingViewWidget'), { ssr: false });

export default function ClientChart() {
    return <ChartWidget />;
}
