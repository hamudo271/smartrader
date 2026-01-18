# Smart Trader - 암호화폐 뉴스 & 마켓 분석 플랫폼

실시간 암호화폐 뉴스, 시장 데이터, 거래 분석을 제공하는 종합 플랫폼입니다.

## 🚀 기술 스택

### Backend
- NestJS
- JWT 인증
- RSS Parser (뉴스 수집)
- Axios (외부 API)
- Nodemailer (이메일 인증)

### Frontend
- Next.js 16
- React 19
- TailwindCSS 4
- TypeScript
- Lucide Icons

## 📦 설치 방법

### Backend
```bash
cd backend
npm install
npm run start:dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🌐 Railway 배포

### 1. 백엔드 서비스 배포

Railway에서 새 프로젝트를 생성하고 GitHub 저장소를 연결합니다.

**환경 변수 설정:**
```env
PORT=4000
NODE_ENV=production
SMTP_EMAIL=your-email@gmail.com
SMTP_PASSWORD=your-app-password
JWT_SECRET=your-secure-jwt-secret
CORS_ORIGIN=https://your-frontend-domain.railway.app
```

**빌드 설정:**
- Root Directory: `backend`
- Build Command: `npm run build`
- Start Command: `npm run start:prod`

### 2. 프론트엔드 서비스 배포

같은 프로젝트에서 새 서비스를 추가합니다.

**환경 변수 설정:**
```env
NEXT_PUBLIC_API_URL=https://your-backend-service.railway.app
```

**빌드 설정:**
- Root Directory: `frontend`
- Build Command: `npm run build`
- Start Command: `npm start`

## 🔑 주요 기능

- ✅ 실시간 암호화폐 뉴스 (6개 소스 통합)
- ✅ 시장 데이터 (Top Gainers/Losers)
- ✅ Fear & Greed Index
- ✅ 실시간 가격 업데이트 (Binance WebSocket)
- ✅ 사용자 인증 (JWT + 이메일 인증)
- ✅ 다크/라이트 모드

## 📝 뉴스 소스

### 한국어
- 블록미디어
- 토큰포스트
- 코인리더스
- 업비트

### 영어
- CoinTelegraph
- CoinDesk

## 🔒 보안

- JWT 토큰 기반 인증
- 이메일 인증 코드 검증
- 비밀번호 해싱 (bcrypt)

## 📄 라이선스

Private - All rights reserved
