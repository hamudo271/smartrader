// ===================================
// 스마트 트레이더 - 종합 뉴스 피드
// 한국어 + 해외 + 거래소 공지 통합
// ===================================

// ===================================
// API 설정
// ===================================
const COINGECKO_API = 'https://api.coingecko.com/api/v3';
const RSS2JSON_API = 'https://api.rss2json.com/v1/api.json';



// 속보 API 엔드포인트
// 속보 API 엔드포인트


// ===================================
// 뉴스 소스 정의 (한국 + 해외 + 거래소)
// ===================================
const NEWS_SOURCES = {
    // 한국 미디어
    blockmedia: {
        name: '블록미디어',
        url: 'https://www.blockmedia.co.kr/feed/',
        lang: 'kr',
        icon: '🇰🇷',
        category: 'korean'
    },
    tokenpost: {
        name: '토큰포스트',
        url: 'https://www.tokenpost.kr/feed',
        lang: 'kr',
        icon: '🇰🇷',
        category: 'korean'
    },
    coinreaders: {
        name: '코인리더스',
        url: 'https://www.coinreaders.com/rss',
        lang: 'kr',
        icon: '🇰🇷',
        category: 'korean'
    },

    // 해외 미디어
    cointelegraph: {
        name: 'CoinTelegraph',
        url: 'https://cointelegraph.com/rss',
        lang: 'en',
        icon: '🌐',
        category: 'global'
    },
    coindesk: {
        name: 'CoinDesk',
        url: 'https://www.coindesk.com/arc/outboundfeeds/rss/',
        lang: 'en',
        icon: '🌐',
        category: 'global'
    },
    theblock: {
        name: 'The Block',
        url: 'https://www.theblock.co/rss.xml',
        lang: 'en',
        icon: '🌐',
        category: 'global'
    },

    // 거래소 (RSS가 없어서 별도 처리 필요)
    upbit: {
        name: '업비트',
        url: null, // API 직접 호출
        lang: 'kr',
        icon: '💹',
        category: 'exchange'
    },
    bithumb: {
        name: '빗썸',
        url: null, // API 직접 호출
        lang: 'kr',
        icon: '💹',
        category: 'exchange'
    }
};

// 업데이트 주기
const MARKET_UPDATE_INTERVAL = 60000; // 1분
const NEWS_UPDATE_INTERVAL = 60000; // 1분마다 뉴스 업데이트

// 마켓 워치(속보) 캐시
let speedNewsCache = [];
let lastSpeedNewsUpdate = null;

// 트렌딩 키워드
const trendingKeywords = [
    { rank: 1, keyword: "비트코인 ETF" },
    { rank: 2, keyword: "SEC 승인" },
    { rank: 3, keyword: "업비트 상장" },
    { rank: 4, keyword: "고래 매수" },
    { rank: 5, keyword: "알트코인" },
    { rank: 6, keyword: "디파이" },
    { rank: 7, keyword: "밈코인" },
    { rank: 8, keyword: "스테이킹" }
];

// ===================================
// DOM Elements
// ===================================
let themeToggle, newsList, marketList, keywordList, loadMoreBtn, mobileMenuBtn;

// ===================================
// State
// ===================================

let currentMarketTab = 'gainers';
let currentNewsFilter = 'all'; // all, korean, global, exchange
let marketDataCache = { gainers: [], losers: [] };
let allNewsCache = []; // 모든 뉴스 통합 저장
let isLoadingMarket = false;
let isLoadingNews = false;
let lastNewsUpdate = null;
let loadedSources = new Set();

// ===================================
// Initialize
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    themeToggle = document.getElementById('themeToggle');
    newsList = document.getElementById('newsList');
    marketList = document.getElementById('marketList');
    keywordList = document.getElementById('keywordList');

    loadMoreBtn = document.getElementById('loadMoreBtn');
    mobileMenuBtn = document.getElementById('mobileMenuBtn');

    initTheme();
    renderKeywords();
    initEventListeners();
    updateTabsUI();

    showNewsLoading();

    // 모든 소스에서 뉴스 가져오기
    fetchAllNews();
    fetchMarketData();

    // 주기적 업데이트
    setInterval(fetchAllNews, NEWS_UPDATE_INTERVAL);
    setInterval(fetchMarketData, MARKET_UPDATE_INTERVAL);
    setInterval(refreshFearGreedImage, 3600000); // 1시간마다 공포&탐욕 이미지 갱신


});

// ===================================
// Modal Logic (내부 뉴스 보기)
// ===================================
const modal = {
    overlay: null,
    init() {
        this.overlay = document.getElementById('newsModal');
        if (!this.overlay) return;

        this.overlay.querySelector('.modal-close-btn').addEventListener('click', () => this.close());
        this.overlay.addEventListener('click', (e) => {
            if (e.target === this.overlay) this.close();
        });

        // ESC 키 닫기
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.overlay.classList.contains('active')) {
                this.close();
            }
        });
    },
    open(news) {
        if (!this.overlay) return;

        const badge = this.overlay.querySelector('.modal-source-badge');
        badge.className = `modal-source-badge news-source-badge ${news.category}`;
        badge.innerHTML = `${news.sourceIcon} ${news.source}`;

        this.overlay.querySelector('.modal-title').textContent = news.title;
        this.overlay.querySelector('.modal-time').textContent = news.time;
        this.overlay.querySelector('.modal-text').innerHTML = news.summary; // HTML 태그 허용 (줄바꿈 등)

        this.overlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // 배경 스크롤 방지
    },
    close() {
        if (!this.overlay) return;
        this.overlay.classList.remove('active');
        document.body.style.overflow = '';
    }
};

// Initialize Modal
document.addEventListener('DOMContentLoaded', () => modal.init());

// ===================================
// 탭 UI 업데이트 (새로운 필터 추가)
// ===================================
function updateTabsUI() {
    const feedTabs = document.querySelector('.feed-tabs');
    if (feedTabs) {
        feedTabs.innerHTML = `
            <button class="tab-btn active" data-filter="all">전체</button>
            <button class="tab-btn breaking" data-filter="coinness">🔥 급속보</button>
            <button class="tab-btn" data-filter="korean">🇰🇷 한국</button>
            <button class="tab-btn" data-filter="global">🌐 해외</button>
            <button class="tab-btn" data-filter="exchange">💹 거래소</button>
            <button class="tab-btn" data-filter="bitcoin">비트코인</button>
            <button class="tab-btn" data-filter="defi">DeFi</button>
        `;

        // 이벤트 리스너 재등록
        feedTabs.querySelectorAll('.tab-btn').forEach(tab => {
            tab.addEventListener('click', () => {
                feedTabs.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                currentNewsFilter = tab.dataset.filter;
                renderNews();
            });
        });
    }
}

// ===================================
// Theme Management
// ===================================
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateTradingViewTheme(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateTradingViewTheme(newTheme);
}

function updateTradingViewTheme(theme) {
    const container = document.querySelector('.tradingview-widget-container');
    if (!container) return;

    const widgetContainer = container.querySelector('.tradingview-widget-container__widget');
    if (!widgetContainer) return;

    widgetContainer.innerHTML = '';

    const oldScript = container.querySelector('script');
    if (oldScript) oldScript.remove();

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js';
    script.async = true;
    script.textContent = JSON.stringify({
        "symbols": [
            { "proName": "BINANCE:BTCUSDT", "title": "BTC/USDT" },
            { "proName": "BINANCE:ETHUSDT", "title": "ETH/USDT" },
            { "proName": "BINANCE:XRPUSDT", "title": "XRP/USDT" },
            { "proName": "BINANCE:SOLUSDT", "title": "SOL/USDT" },
            { "proName": "BINANCE:DOGEUSDT", "title": "DOGE/USDT" },
            { "proName": "BINANCE:ADAUSDT", "title": "ADA/USDT" }
        ],
        "showSymbolLogo": true,
        "isTransparent": true,
        "displayMode": "adaptive",
        "colorTheme": theme,
        "locale": "kr"
    });

    container.appendChild(script);
}

// ===================================
// 모든 소스에서 뉴스 가져오기
// ===================================
async function fetchAllNews() {
    if (isLoadingNews) return;
    isLoadingNews = true;

    const fetchPromises = [];

    // RSS 피드가 있는 소스들
    for (const [key, source] of Object.entries(NEWS_SOURCES)) {
        if (source.url) {
            fetchPromises.push(
                fetchRSSFeed(key, source).catch(err => {
                    console.warn(`${source.name} 로드 실패:`, err);
                    return [];
                })
            );
        }
    }

    // 거래소 공지 (별도 처리)
    fetchPromises.push(fetchUpbitNotices().catch(() => []));
    fetchPromises.push(fetchBithumbNotices().catch(() => []));

    try {
        const results = await Promise.all(fetchPromises);

        // 모든 뉴스 통합
        const allNews = results.flat();

        // 중복 제거 및 정렬
        const seen = new Set();
        allNewsCache = allNews
            .sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate))
            .filter(news => {
                const key = news.title.substring(0, 50);
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });

        // 마켓 워치(속보) 생성
        speedNewsCache = generateSpeedNews(allNewsCache);

        // 전체 뉴스에 속보 통합 (선택적) 또는 별도 관리
        // 여기서는 캐시를 분리해서 관리하지만 렌더링 시 합침

        renderNews();
        updateNewsTimestamp();
        lastNewsUpdate = new Date();

    } catch (error) {
        console.error('뉴스 로드 실패:', error);
        showNewsError();
    } finally {
        isLoadingNews = false;
    }
}



// ===================================
// RSS 피드 가져오기
// ===================================
async function fetchRSSFeed(sourceKey, source) {
    const response = await fetch(
        `${RSS2JSON_API}?rss_url=${encodeURIComponent(source.url)}`
    );

    if (!response.ok) throw new Error('RSS 요청 실패');

    const data = await response.json();

    if (data.status !== 'ok' || !data.items) return [];

    loadedSources.add(sourceKey);

    return data.items.slice(0, 10).map((item, index) => ({
        id: `${sourceKey}-${index}-${Date.now()}`,
        title: item.title,
        summary: stripHtml(item.description).substring(0, 150) + '...',
        link: item.link,
        pubDate: item.pubDate,
        time: formatNewsTime(item.pubDate),
        source: source.name,
        sourceKey: sourceKey,
        sourceIcon: source.icon,
        category: source.category,
        lang: source.lang,
        thumbnail: item.thumbnail || item.enclosure?.link || null,
        tag: detectTag(item.title),
        likes: Math.floor(Math.random() * 1000) + 50,
        comments: Math.floor(Math.random() * 200) + 5,
        isNew: index < 2
    }));
}

// ===================================
// 업비트 공지사항 가져오기
// ===================================
async function fetchUpbitNotices() {
    try {
        // 업비트 공지사항 API (CORS 우회 필요할 수 있음)
        const response = await fetch('https://api-manager.upbit.com/api/v1/notices?page=1&per_page=10');

        if (!response.ok) throw new Error('업비트 API 실패');

        const data = await response.json();

        if (!data.data?.list) return [];

        loadedSources.add('upbit');

        return data.data.list.map((item, index) => ({
            id: `upbit-${item.id}`,
            title: item.title,
            summary: item.title, // 업비트는 요약이 없음
            link: `https://upbit.com/service_center/notice?id=${item.id}`,
            pubDate: item.created_at,
            time: formatNewsTime(item.created_at),
            source: '업비트',
            sourceKey: 'upbit',
            sourceIcon: '💹',
            category: 'exchange',
            lang: 'kr',
            thumbnail: null,
            tag: detectExchangeTag(item.title),
            likes: Math.floor(Math.random() * 500) + 100,
            comments: Math.floor(Math.random() * 100) + 10,
            isNew: index < 2
        }));
    } catch (error) {
        console.warn('업비트 공지 로드 실패:', error);
        return [];
    }
}

// ===================================
// 빗썸 공지사항 가져오기
// ===================================
async function fetchBithumbNotices() {
    try {
        // 빗썸은 공개 API가 없어서 RSS2JSON으로 시뮬레이션
        return [];
    } catch (error) {
        console.warn('빗썸 공지 로드 실패:', error);
        return [];
    }
}

// ===================================
// Market Watch (통합 속보) 생성
// ===================================
function generateSpeedNews(allNews) {
    // 1. 모든 뉴스 중 최신 10개 추출
    // 2. 제목이 자극적이거나 '속보', '급등', '급락', 'SEC' 키워드 포함 시 가중치

    return allNews
        .slice(0, 20) // 최신 20개 중에서
        .filter(n => isBreaking(n)) // 속보성 뉴스 필터링
        .slice(0, 8) // 상위 8개만 '급속보'로 선정
        .map(n => ({
            ...n,
            id: `breaking-${n.id}`, // ID 변경하여 중복 방지
            source: 'Market Watch',
            sourceIcon: '⚡',
            category: 'coinness', // 스타일 재사용
            tag: { text: '속보', type: 'urgent' }
        }));
}

function isBreaking(news) {
    const title = news.title.toLowerCase();
    const keywords = ['속보', 'breaking', 'urgent', 'sec', 'etf', 'binance', 'upbit', 'coinbase', '급등', '급락', 'hack', '해킹', '승인'];

    // 키워드가 포함되거나 발행된지 30분 이내인 경우
    const isRecent = (new Date() - new Date(news.pubDate)) < 30 * 60 * 1000;
    return keywords.some(k => title.includes(k)) || isRecent;
}

// ===================================
// 거래소 태그 감지
// ===================================
function detectExchangeTag(title) {
    const titleLower = title.toLowerCase();

    if (titleLower.includes('상장') || titleLower.includes('listing')) {
        return { text: '상장', type: 'positive' };
    } else if (titleLower.includes('상폐') || titleLower.includes('delist')) {
        return { text: '상폐', type: 'urgent' };
    } else if (titleLower.includes('점검') || titleLower.includes('maintenance')) {
        return { text: '점검', type: 'urgent' };
    } else if (titleLower.includes('에어드롭') || titleLower.includes('airdrop')) {
        return { text: '에어드롭', type: 'positive' };
    }
    return { text: '공지', type: 'normal' };
}

// ===================================
// 유틸리티 함수들
// ===================================
function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
}

function formatNewsTime(pubDate) {
    const date = new Date(pubDate);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return '방금 전';
    if (diffMins < 60) return `${diffMins}분 전`;
    if (diffHours < 24) return `${diffHours}시간 전`;

    return date.toLocaleDateString('ko-KR', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function detectTag(title) {
    const titleLower = title.toLowerCase();

    if (titleLower.includes('surge') || titleLower.includes('soar') || titleLower.includes('rally') || titleLower.includes('급등')) {
        return { text: '상승', type: 'positive' };
    } else if (titleLower.includes('crash') || titleLower.includes('drop') || titleLower.includes('plunge') || titleLower.includes('급락')) {
        return { text: '하락', type: 'urgent' };
    } else if (titleLower.includes('breaking') || titleLower.includes('속보') || titleLower.includes('긴급')) {
        return { text: '속보', type: 'urgent' };
    } else if (titleLower.includes('sec') || titleLower.includes('regulation') || titleLower.includes('규제')) {
        return { text: '규제', type: 'warning' };
    }
    return null;
}

function updateNewsTimestamp() {
    const feedHeader = document.querySelector('.feed-header h1');
    if (!feedHeader) return;

    const now = new Date();
    const timeStr = now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });

    let liveIndicator = document.querySelector('.live-indicator');
    if (!liveIndicator) {
        liveIndicator = document.createElement('span');
        liveIndicator.className = 'live-indicator';
        feedHeader.appendChild(liveIndicator);
    }

    const sourceCount = loadedSources.size;
    liveIndicator.innerHTML = `
        <span class="live-dot"></span>
        <span>LIVE</span>
        <span class="update-time">${timeStr} · ${sourceCount}개 소스</span>
    `;
}

function showNewsLoading() {
    if (newsList) {
        newsList.innerHTML = `
            <div class="news-loading">
                <div class="spinner"></div>
                <span>뉴스를 불러오는 중... (한국/해외/거래소)</span>
            </div>
        `;
    }
}

function showNewsError() {
    const errorBanner = document.createElement('div');
    errorBanner.className = 'news-error';
    errorBanner.innerHTML = `<span>⚠️ 일부 뉴스 로드 실패</span>`;

    const feedHeader = document.querySelector('.feed-header');
    if (feedHeader && !document.querySelector('.news-error')) {
        feedHeader.appendChild(errorBanner);
        setTimeout(() => errorBanner.remove(), 5000);
    }
}

// ===================================
// Render News
// ===================================
function renderNews() {
    let filteredNews = [...allNewsCache];

    // 급속보 탭일 경우 별도 캐시 사용
    if (currentNewsFilter === 'coinness') {
        filteredNews = speedNewsCache;
    } else if (currentNewsFilter !== 'all') {
        // ... 기존 필터 로직 ...
        if (currentNewsFilter === 'korean') {
            filteredNews = allNewsCache.filter(n => n.lang === 'kr');
        } else if (currentNewsFilter === 'global') {
            filteredNews = allNewsCache.filter(n => n.lang === 'en');
        } else if (currentNewsFilter === 'exchange') {
            filteredNews = allNewsCache.filter(n => n.category === 'exchange');
        } else if (currentNewsFilter === 'bitcoin') {
            filteredNews = allNewsCache.filter(n =>
                n.title.toLowerCase().includes('bitcoin') ||
                n.title.toLowerCase().includes('btc') ||
                n.title.toLowerCase().includes('비트코인')
            );
        } else if (currentNewsFilter === 'defi') {
            filteredNews = allNewsCache.filter(n =>
                n.title.toLowerCase().includes('defi') ||
                n.title.toLowerCase().includes('디파이')
            );
        }
    }

    if (filteredNews.length === 0) {
        newsList.innerHTML = `
            <div class="no-news">
                <p>해당 카테고리의 뉴스가 없습니다.</p>
                <button onclick="currentNewsFilter='all'; renderNews();" class="refresh-btn">전체 뉴스 보기</button>
            </div>
        `;
        return;
    }

    newsList.innerHTML = filteredNews.map(news => createNewsCard(news)).join('');
}

// 전역 모달 오픈 함수
window.openNewsModal = function (id) {
    const news = allNewsCache.find(n => n.id === id) || speedNewsCache.find(n => n.id === id);
    if (news) {
        modal.open(news);
    } else {
        console.error('뉴스 찾기 실패:', id);
    }
};

function createNewsCard(news) {
    const tagHtml = news.tag
        ? `<span class="news-tag ${news.tag.type}">${news.tag.text}</span>`
        : '';

    const thumbnailHtml = news.thumbnail
        ? `<img src="${news.thumbnail}" alt="" class="news-thumbnail" onerror="this.style.display='none'">`
        : '';

    return `
        <article class="news-card ${news.isNew ? 'new' : ''}" data-id="${news.id}" data-source="${news.sourceKey}">
            <div class="news-card-header">
                <span class="news-time">${news.time}</span>
                <span class="news-source-badge ${news.category}">
                    ${news.sourceIcon} ${news.source}
                </span>
                ${tagHtml}
            </div>
            <div class="news-content">
                ${thumbnailHtml}
                <div class="news-text">
                    <h2 class="news-title" onclick="openNewsModal('${news.id}')">
                        ${news.title}
                    </h2>
                    <p class="news-summary">${news.summary}</p>
                </div>
            </div>
            <div class="news-actions">
                <button class="action-btn like-btn" onclick="toggleLike('${news.id}')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                    </svg>
                    <span>${formatNumber(news.likes)}</span>
                </button>
                <button class="action-btn">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                    <span>${formatNumber(news.comments)}</span>
                </button>
                <button class="action-btn" onclick="shareNews('${news.link}')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                    </svg>
                    <span>공유</span>
                </button>
            </div>
        </article>
    `;
}

function shareNews(url) {
    if (navigator.share) {
        navigator.share({ title: '스마트 트레이더 뉴스', url: url });
    } else {
        navigator.clipboard.writeText(url);
        alert('링크가 복사되었습니다!');
    }
}

// ===================================
// CoinGecko API - 마켓 데이터
// ===================================
async function fetchMarketData() {
    if (isLoadingMarket) return;
    isLoadingMarket = true;

    try {
        const response = await fetch(
            `${COINGECKO_API}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=24h`
        );

        if (!response.ok) throw new Error('API 요청 실패');

        const data = await response.json();

        const sortedByChange = [...data].sort((a, b) =>
            b.price_change_percentage_24h - a.price_change_percentage_24h
        );

        marketDataCache.gainers = sortedByChange.slice(0, 5).map((coin, index) => ({
            rank: index + 1,
            coin: coin.symbol.toUpperCase(),
            price: formatPrice(coin.current_price),
            change: `+${coin.price_change_percentage_24h.toFixed(2)}%`,
            image: coin.image
        }));

        marketDataCache.losers = sortedByChange.slice(-5).reverse().map((coin, index) => ({
            rank: index + 1,
            coin: coin.symbol.toUpperCase(),
            price: formatPrice(coin.current_price),
            change: `${coin.price_change_percentage_24h.toFixed(2)}%`,
            image: coin.image
        }));

        renderMarket(currentMarketTab);
        updateLastUpdatedTime();

    } catch (error) {
        console.error('마켓 데이터 로드 실패:', error);
    } finally {
        isLoadingMarket = false;
    }
}

function formatPrice(price) {
    if (price >= 1000) return `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (price >= 1) return `$${price.toFixed(2)}`;
    if (price >= 0.0001) return `$${price.toFixed(4)}`;
    return `$${price.toFixed(8)}`;
}

function updateLastUpdatedTime() {
    const marketWidget = document.querySelector('.market-widget .widget-title');
    if (marketWidget) {
        let timeSpan = marketWidget.querySelector('.update-time');
        if (!timeSpan) {
            timeSpan = document.createElement('span');
            timeSpan.className = 'update-time';
            marketWidget.appendChild(timeSpan);
        }
        const now = new Date();
        timeSpan.textContent = `(${now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })})`;
    }
}

function renderMarket(type = 'gainers') {
    currentMarketTab = type;
    const data = marketDataCache[type] || [];

    if (!marketList) return;

    document.querySelectorAll('.market-tab').forEach(tab => {
        tab.classList.toggle('active',
            (tab.textContent.includes('상승') && type === 'gainers') ||
            (tab.textContent.includes('하락') && type === 'losers')
        );
    });

    if (data.length === 0) {
        marketList.innerHTML = `<div class="market-loading"><div class="spinner"></div><span>로딩 중...</span></div>`;
        return;
    }

    marketList.innerHTML = data.map(item => `
        <div class="market-item">
            <div class="market-info">
                <span class="market-rank">${item.rank}</span>
                ${item.image ? `<img src="${item.image}" alt="${item.coin}" class="market-icon">` : ''}
                <span class="market-coin">${item.coin}</span>
            </div>
            <span class="market-price">${item.price}</span>
            <span class="market-change ${type === 'gainers' ? 'positive' : 'negative'}">${item.change}</span>
        </div>
    `).join('');
}

function renderKeywords() {
    if (!keywordList) return;
    keywordList.innerHTML = trendingKeywords.map(item => `
        <span class="keyword-tag"><span class="rank">#${item.rank}</span>${item.keyword}</span>
    `).join('');
}

// ===================================
// Event Listeners
// ===================================
function initEventListeners() {
    if (themeToggle) themeToggle.addEventListener('click', toggleTheme);

    document.querySelectorAll('.market-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            renderMarket(tab.textContent.includes('상승') ? 'gainers' : 'losers');
        });
    });

    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            loadMoreBtn.textContent = '새로고침 중...';
            fetchAllNews().then(() => {
                loadMoreBtn.textContent = '새로고침';
            });
        });
    }



    if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', () => mobileMenuBtn.classList.toggle('active'));
}

function toggleLike(newsId) {
    const news = allNewsCache.find(n => n.id === newsId);
    if (news) {
        news.likes += 1;
        const card = document.querySelector(`[data-id="${newsId}"]`);
        if (card) {
            const likeBtn = card.querySelector('.like-btn');
            likeBtn.classList.add('liked');
            likeBtn.querySelector('span').textContent = formatNumber(news.likes);
        }
    }
}

function formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}



// ===================================
// Keyboard Shortcuts
// ===================================
document.addEventListener('keydown', (e) => {
    const active = document.activeElement;
    if (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA') return;

    if (e.key === 'd') toggleTheme();
    if (e.key === 't') window.scrollTo({ top: 0, behavior: 'smooth' });
    if (e.key === 'r') { showNewsLoading(); fetchAllNews(); fetchMarketData(); }
});

// ===================================
// Visibility Change
// ===================================
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && lastNewsUpdate) {
        if ((new Date() - lastNewsUpdate) > 180000) { // 3분 이상
            fetchAllNews();
            fetchMarketData();
        }
    }
});

console.log('스마트 트레이더 v2.0 - 종합 뉴스 피드 로드 완료!');


