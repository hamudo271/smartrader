import axios from 'axios';
import { NewsItem, MarketData, FearGreedData } from '../types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const api = {
    getNews: async (): Promise<NewsItem[]> => {
        const response = await axios.get(`${API_URL}/news`);
        return response.data;
    },

    getMarketData: async (): Promise<MarketData> => {
        const response = await axios.get(`${API_URL}/market`);
        return response.data;
    },

    getFearGreedIndex: async (): Promise<any> => {
        const response = await axios.get(`${API_URL}/market/fear-greed`);
        return response.data;
    }
};
