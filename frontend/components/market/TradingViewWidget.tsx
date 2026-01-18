"use client";

import { useEffect, useRef, memo } from 'react';

function TradingViewWidget() {
    const container = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!container.current) return;

        // Clear previous widget
        container.current.innerHTML = "";

        const script = document.createElement("script");
        script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
        script.type = "text/javascript";
        script.async = true;
        script.innerHTML = `
      {
        "autosize": true,
        "symbol": "BINANCE:BTCUSDT",
        "interval": "D",
        "timezone": "Etc/UTC",
        "theme": "light",
        "style": "1",
        "locale": "en",
        "enable_publishing": false,
        "allow_symbol_change": true,
        "calendar": false,
        "support_host": "https://www.tradingview.com"
      }`;

        container.current.appendChild(script);
    }, []);

    return (
        <div className="h-full w-full bg-white dark:bg-[#1e1e20] rounded-xl overflow-hidden shadow-sm border border-slate-100 dark:border-zinc-800" ref={container}>
            {/* Widget injected here */}
        </div>
    );
}

export default memo(TradingViewWidget);
