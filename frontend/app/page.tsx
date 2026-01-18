import Header from '../components/layout/Header';
import MarketTicker from '../components/layout/MarketTicker';
import NewsFeed from '../components/news/NewsFeed';
import NewsTicker from '../components/news/NewsTicker';
import MajorNewsWidget from '../components/news/MajorNewsWidget';
import MarketWidget from '../components/widgets/MarketWidget';
import FearGreedWidget from '../components/widgets/FearGreedWidget';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-black font-sans text-[#333] dark:text-[#eee]">
      <Header />
      <NewsTicker />
      <MarketTicker />

      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* Left Column: News Feed (3 cols -> approx 25%) */}
          <div className="lg:col-span-3 space-y-4">
            {/* Moved sticky container to inner div so content scrolls naturally if needed, 
                 or keep it sticky. Coinness left side is usually navigation or specific feeds. 
                 For now, keeping NewsFeed here but adding the Major Widget to the RIGHT column as per typical layout, 
                 or maybe Left? Screenshot 1 is a "popover" or widget. Screenshot 2 is mobile header. 
                 The "Major News" list (1-5) often sits in a sidebar. 
                 Existing code has NewsFeed in Left Column. 
                 I'll keep NewsFeed here for now. 
             */}
            <div className="bg-white dark:bg-[#1e1e20] rounded-xl shadow-sm border border-slate-100 dark:border-zinc-800 overflow-hidden">
              <div className="p-4 border-b border-slate-50 dark:border-zinc-800 flex justify-between items-center">
                <h2 className="font-bold text-lg text-coinness-blue">주요 뉴스</h2>
                <span className="text-xs text-gray-400 animate-pulse">● 라이브</span>
              </div>
              <NewsFeed />
            </div>
          </div>

          {/* Center Column: Charts & Main Market Data (6 cols -> 50%) */}
          <div className="lg:col-span-6 space-y-6">

            {/* Market Summary or Feed */}
            <div className="bg-white dark:bg-[#1e1e20] rounded-xl shadow-sm border border-slate-100 dark:border-zinc-800 p-6 min-h-[400px]">
              <h3 className="font-bold mb-4">시장 동향</h3>
              <p className="text-sm text-gray-500">실시간 시장 분석 및 주요 트렌드가 여기에 표시됩니다.</p>
            </div>
          </div>

          {/* Right Column: Widgets (3 cols -> 25%) */}
          <div className="lg:col-span-3 space-y-6">
            <div className="sticky top-32 space-y-6">
              <MajorNewsWidget />
              <MarketWidget />
              <FearGreedWidget />

              {/* Promo/Calendar Widget */}
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-4 text-white shadow-lg">
                <h3 className="font-bold text-sm mb-1">코인 일정</h3>
                <p className="text-xs opacity-90">주요 토큰 잠금 해제 및 이벤트 확인</p>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
