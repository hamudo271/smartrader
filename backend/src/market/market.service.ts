import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class MarketService {
    private readonly logger = new Logger(MarketService.name);
    private readonly COINGECKO_API = 'https://api.coingecko.com/api/v3';

    // Cache to avoid CoinGecko rate limits
    private marketCache: any = { gainers: [], losers: [] };
    private lastUpdate: number = 0;
    private readonly CACHE_DURATION = 60 * 1000; // 1 minute

    // Fear & Greed Cache
    private fgCache: any = null;
    private fgLastUpdate: number = 0;
    private readonly FG_CACHE_DURATION = 60 * 60 * 1000; // 1 hour

    async getFearGreedIndex() {
        const now = Date.now();
        if (this.fgCache && now - this.fgLastUpdate < this.FG_CACHE_DURATION) {
            return this.fgCache;
        }

        this.logger.log('Fetching Fear & Greed Index...');
        try {
            const response = await axios.get('https://api.alternative.me/fng/');
            const data = response.data;

            if (data.data && data.data.length > 0) {
                this.fgCache = {
                    value: parseInt(data.data[0].value),
                    classification: data.data[0].value_classification,
                    timestamp: parseInt(data.data[0].timestamp),
                };
                this.fgLastUpdate = now;
            }
            return this.fgCache;
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to fetch F&G Index: ${errorMessage}`);
            return this.fgCache;
        }
    }

    async getMarketData() {
        const now = Date.now();
        if (this.marketCache.gainers.length > 0 && now - this.lastUpdate < this.CACHE_DURATION) {
            return this.marketCache;
        }

        this.logger.log('Fetching market data from CoinGecko...');
        try {
            const response = await axios.get(
                `${this.COINGECKO_API}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=24h`,
                { headers: { 'Accept': 'application/json' } }
            );

            const data = response.data;
            if (!Array.isArray(data)) return this.marketCache;

            // Sort by 24h change
            const sorted = [...data].sort((a: any, b: any) => b.price_change_percentage_24h - a.price_change_percentage_24h);

            this.marketCache = {
                gainers: sorted.slice(0, 5).map(this.transformCoin),
                losers: sorted.slice(-5).reverse().map(this.transformCoin),
            };
            this.lastUpdate = now;

            return this.marketCache;
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            this.logger.error(`Failed to fetch market data: ${errorMessage}`);
            return this.marketCache; // Return stale data on error
        }
    }

    private transformCoin(coin: any, index: number) {
        return {
            rank: index + 1,
            coin: coin.symbol.toUpperCase(),
            price: coin.current_price,
            change: coin.price_change_percentage_24h,
            image: coin.image,
        };
    }
}
