"use client";

import { useEffect, useRef } from 'react';
import { useTheme } from 'next-themes';

export default function MarketTicker() {
    const containerRef = useRef<HTMLDivElement>(null);
    const { theme } = useTheme();

    useEffect(() => {
        if (!containerRef.current) return;

        // Clear previous script if any (though React usually handles this via cleanup, appending requires manual care if we want to valid react patterns, but for external scripts usually we just append)
        containerRef.current.innerHTML = '';

        const script = document.createElement('script');
        script.src = "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js";
        script.async = true;
        script.innerHTML = JSON.stringify({
            "symbols": [
                {
                    "proName": "BINANCE:BTCUSDT",
                    "title": "Bitcoin"
                },
                {
                    "proName": "BINANCE:ETHUSDT",
                    "title": "Ethereum"
                },
                {
                    "proName": "BINANCE:SOLUSDT",
                    "title": "Solana"
                },
                {
                    "proName": "BINANCE:XRPUSDT",
                    "title": "XRP"
                },
                {
                    "proName": "BINANCE:DOGEUSDT",
                    "title": "Dogecoin"
                },
                {
                    "proName": "BINANCE:XAUTUSDT",
                    "title": "Tether Gold"
                }
            ],
            "showSymbolLogo": true,
            "colorTheme": theme === 'dark' ? 'dark' : 'light',
            "isTransparent": false,
            "displayMode": "adaptive",
            "locale": "kr"
        });

        containerRef.current.appendChild(script);
    }, [theme]); // Re-render on theme change to update widget theme

    return (
        <div className="tradingview-widget-container" ref={containerRef}>
            <div className="tradingview-widget-container__widget"></div>
        </div>
    );
}
