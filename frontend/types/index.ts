export interface NewsItem {
    id: string;
    title: string;
    summary?: string;
    content?: string;
    publishedAt: string; // ISO String
    source: string;
    url?: string;
    link?: string; // Legacy support
    relatedCoins?: string[];
    icon?: string;
}

export interface MarketData {
    gainers: MarketItem[];
    losers: MarketItem[];
}

export interface MarketItem {
    rank: number;
    coin: string;
    price: number;
    change: number;
    image: string;
}

export interface FearGreedData {
    value: number;
    value_classification: string;
    timestamp: string;
}
