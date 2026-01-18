type PriceHandler = (data: any) => void;

class BinanceWebSocket {
    private ws: WebSocket | null = null;
    private subscribers: Map<string, PriceHandler[]> = new Map();
    private isConnecting: boolean = false;
    private reconnectTimer: NodeJS.Timeout | null = null;
    private activeStreams: Set<string> = new Set();

    constructor() {
        if (typeof window !== 'undefined') {
            this.connect();
        }
    }

    connect() {
        if (this.ws?.readyState === WebSocket.OPEN || this.isConnecting) return;
        this.isConnecting = true;

        // Connect to Binance Futures or Spot. Using Spot for general prices.
        // Base URL for combined streams
        this.ws = new WebSocket('wss://stream.binance.com:9443/ws');

        this.ws.onopen = () => {
            console.log('Connected to Binance WebSocket');
            this.isConnecting = false;
            this.resubscribe();
        };

        this.ws.onmessage = (event) => {
            const message = JSON.parse(event.data);
            if (message.e === '24hrTicker') {
                this.handleTickerMessage(message);
            }
        };

        this.ws.onclose = () => {
            console.log('Binance WebSocket disconnected');
            this.isConnecting = false;
            this.ws = null;
            this.reconnectTimer = setTimeout(() => this.connect(), 3000);
        };

        this.ws.onerror = (error) => {
            console.error('Binance WebSocket Error:', error);
            this.ws?.close();
        };
    }

    subscribe(symbol: string, callback: PriceHandler) {
        const symbolLower = symbol.toLowerCase() + 'usdt'; // Defaulting to USDT pairs

        if (!this.subscribers.has(symbolLower)) {
            this.subscribers.set(symbolLower, []);
            this.activeStreams.add(symbolLower);
            this.sendSubscription(symbolLower);
        }

        this.subscribers.get(symbolLower)?.push(callback);

        // Return unsubscribe function
        return () => {
            const callbacks = this.subscribers.get(symbolLower);
            if (callbacks) {
                const index = callbacks.indexOf(callback);
                if (index > -1) {
                    callbacks.splice(index, 1);
                }
                if (callbacks.length === 0) {
                    this.subscribers.delete(symbolLower);
                    this.activeStreams.delete(symbolLower);
                    // Optional: Send unsubscribe command to Binance if needed
                }
            }
        };
    }

    private sendSubscription(symbol: string) {
        if (this.ws?.readyState === WebSocket.OPEN) {
            const payload = {
                method: "SUBSCRIBE",
                params: [`${symbol}@ticker`],
                id: Date.now()
            };
            this.ws.send(JSON.stringify(payload));
        }
    }

    private resubscribe() {
        const streams = Array.from(this.activeStreams).map(s => `${s}@ticker`);
        if (streams.length > 0 && this.ws?.readyState === WebSocket.OPEN) {
            const payload = {
                method: "SUBSCRIBE",
                params: streams,
                id: Date.now()
            };
            this.ws.send(JSON.stringify(payload));
        }
    }

    private handleTickerMessage(data: any) {
        // data.s is symbol, e.g., "BTCUSDT"
        const symbol = data.s.toLowerCase();
        const handlers = this.subscribers.get(symbol);
        if (handlers) {
            const formattedData = {
                symbol: data.s,
                price: parseFloat(data.c),
                change: parseFloat(data.P),
                high: parseFloat(data.h),
                low: parseFloat(data.l),
                volume: parseFloat(data.v)
            };
            handlers.forEach(handler => handler(formattedData));
        }
    }
}

export const wsClient = new BinanceWebSocket();
