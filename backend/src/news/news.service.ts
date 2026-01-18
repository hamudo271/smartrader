import { Injectable, Logger } from '@nestjs/common';
import Parser from 'rss-parser';
import axios from 'axios';

@Injectable()
export class NewsService {
    private readonly logger = new Logger(NewsService.name);
    private readonly parser = new Parser();

    // Cache mechanism
    private newsCache: any[] = [];
    private lastUpdate: number = 0;
    private readonly CACHE_DURATION = 60 * 1000; // 1 minute

    private readonly NEWS_SOURCES = {
        blockmedia: {
            name: '블록미디어',
            url: 'https://www.blockmedia.co.kr/feed/',
            lang: 'kr',
            icon: '🇰🇷',
        },
        tokenpost: {
            name: '토큰포스트',
            url: 'https://www.tokenpost.kr/feed',
            lang: 'kr',
            icon: '🇰🇷',
        },
        coinreaders: {
            name: '코인리더스',
            url: 'https://www.coinreaders.com/rss',
            lang: 'kr',
            icon: '🇰🇷',
        },
        cointelegraph: {
            name: 'CoinTelegraph',
            url: 'https://cointelegraph.com/rss',
            lang: 'en',
            icon: '🌐',
        },
        coindesk: {
            name: 'CoinDesk',
            url: 'https://www.coindesk.com/arc/outboundfeeds/rss/',
            lang: 'en',
            icon: '🌐',
        },
    };

    async getAllNews() {
        const now = Date.now();
        if (this.newsCache.length > 0 && now - this.lastUpdate < this.CACHE_DURATION) {
            return this.newsCache;
        }

        this.logger.log('Fetching fresh news...');
        const promises = Object.entries(this.NEWS_SOURCES).map(([key, source]) =>
            this.fetchRSS(key, source),
        );

        // Add Upbit notices
        promises.push(this.fetchUpbitNotices());

        const results = await Promise.all(promises);
        const allNews = results.flat();

        // Deduplicate and sort
        const seen = new Set();
        this.newsCache = allNews
            .sort((a: any, b: any) => {
                const dateA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
                const dateB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
                return dateB - dateA;
            })
            .filter((news: any) => {
                if (!news.title) return false;
                const key = news.title.substring(0, 50);
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });

        this.lastUpdate = now;
        return this.newsCache;
    }

    async getNews(limit: number = 20, offset: number = 0) {
        const allNews = await this.getAllNews();
        return allNews.slice(offset, offset + limit);
    }

    private async fetchRSS(sourceKey: string, source: any) {
        try {
            const feed = await this.parser.parseURL(source.url);
            return feed.items.map((item, index) => {
                // Simple coin detection
                const text = (item.title + ' ' + item.contentSnippet).toLowerCase();
                const relatedCoins: string[] = [];
                if (text.includes('bitcoin') || text.includes('btc')) relatedCoins.push('BTC');
                if (text.includes('ethereum') || text.includes('eth')) relatedCoins.push('ETH');
                if (text.includes('ripple') || text.includes('xrp')) relatedCoins.push('XRP');
                if (text.includes('doge')) relatedCoins.push('DOGE');

                return {
                    id: `${sourceKey}-${index}-${Date.now()}`,
                    title: item.title,
                    summary: item.contentSnippet?.substring(0, 200) + '...' || '',
                    content: item.content,
                    url: item.link, // standardized to url
                    publishedAt: item.pubDate, // standardized to publishedAt
                    source: source.name,
                    icon: source.icon,
                    relatedCoins
                };
            });
        } catch (error) {
            // Safe error handling for logs
            const errorMessage = error instanceof Error ? error.message : String(error);
            this.logger.warn(`Failed to fetch ${source.name}: ${errorMessage}`);
            return [];
        }
    }

    private async fetchUpbitNotices() {
        try {
            const response = await axios.get('https://api-manager.upbit.com/api/v1/notices?page=1&per_page=10');
            const list = response.data.data.list;

            return list.map((item: any) => ({
                id: `upbit-${item.id}`,
                title: item.title,
                summary: 'Upbit Exchange Notice',
                url: `https://upbit.com/service_center/notice?id=${item.id}`,
                publishedAt: item.created_at,
                source: '업비트',
                icon: '💹',
                relatedCoins: []
            }));
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            this.logger.warn(`Failed to fetch Upbit notices: ${errorMessage}`);
            return [];
        }
    }
}
