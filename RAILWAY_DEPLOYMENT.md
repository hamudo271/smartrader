# Railway 배포 가이드

## 📋 배포 전 체크리스트

- [x] GitHub 저장소 연결: https://github.com/hamudo271/smartrader.git
- [ ] Railway 계정 생성
- [ ] Gmail 앱 비밀번호 생성 (이메일 인증용)
- [ ] JWT Secret 생성

## 🚀 단계별 배포 가이드

### 1단계: Railway 프로젝트 생성

1. [Railway](https://railway.app)에 로그인
2. "New Project" 클릭
3. "Deploy from GitHub repo" 선택
4. `hamudo271/smartrader` 저장소 선택

### 2단계: 백엔드 서비스 설정

Railway에서 자동으로 백엔드 서비스를 감지합니다.

#### 서비스 설정
- **Service Name**: `backend`
- **Root Directory**: `backend`

#### 환경 변수 설정

Railway Dashboard → Backend Service → Variables 탭에서 다음 환경 변수를 추가하세요:

```env
# 필수 환경 변수
PORT=4000
NODE_ENV=production

# SMTP 설정 (Gmail 사용)
SMTP_EMAIL=your-email@gmail.com
SMTP_PASSWORD=your-gmail-app-password

# JWT 설정 (랜덤 문자열 생성)
JWT_SECRET=your-super-secure-random-jwt-secret-here

# CORS 설정 (나중에 프론트엔드 URL로 업데이트)
CORS_ORIGIN=http://localhost:3000
```

**중요:**
- `SMTP_PASSWORD`는 Gmail 앱 비밀번호여야 합니다 (일반 비밀번호 아님)
- Gmail 앱 비밀번호 생성: Google 계정 → 보안 → 2단계 인증 → 앱 비밀번호

#### JWT Secret 생성 방법

터미널에서 실행:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

또는 온라인 도구 사용: https://www.uuidgenerator.net/

### 3단계: 프론트엔드 서비스 설정

같은 Railway 프로젝트에서 "New Service" → "GitHub Repo" 선택

#### 서비스 설정
- **Service Name**: `frontend`
- **Root Directory**: `frontend`

#### 환경 변수 설정

```env
# 백엔드 API URL (백엔드 서비스 배포 후 URL 확인)
NEXT_PUBLIC_API_URL=https://backend-production-xxxx.up.railway.app
```

**백엔드 URL 찾기:**
1. Railway Dashboard → Backend Service 선택
2. "Settings" 탭 → "Domains" 섹션
3. "Generate Domain" 클릭하여 공개 도메인 생성
4. 생성된 URL을 복사하여 프론트엔드 환경 변수에 설정

### 4단계: CORS 설정 업데이트

프론트엔드가 배포되면:

1. 프론트엔드 공개 도메인 생성 (Settings → Domains → Generate Domain)
2. 백엔드 환경 변수 업데이트:
   ```env
   CORS_ORIGIN=https://frontend-production-xxxx.up.railway.app
   ```
3. 백엔드 서비스 재배포 (자동으로 진행됨)

### 5단계: 배포 확인

#### 백엔드 확인
브라우저에서 백엔드 URL 방문:
```
https://your-backend-url.railway.app/news
```

JSON 응답이 보이면 성공!

#### 프론트엔드 확인
브라우저에서 프론트엔드 URL 방문:
```
https://your-frontend-url.railway.app
```

홈페이지가 로드되고 뉴스가 표시되면 성공!

## 🔧 Railway 빌드 설정 (자동 감지)

Railway는 자동으로 다음을 감지합니다:

### 백엔드
- **Install**: `npm install`
- **Build**: `npm run build`
- **Start**: `npm run start:prod`

### 프론트엔드
- **Install**: `npm install`
- **Build**: `npm run build`
- **Start**: `npm start`

## 🐛 문제 해결

### 1. 백엔드가 시작되지 않음
- Railway 로그 확인: Service → Deployments → 최신 배포 클릭
- 환경 변수가 모두 설정되었는지 확인
- `PORT` 환경 변수가 설정되어 있는지 확인

### 2. 프론트엔드에서 API 호출 실패
- `NEXT_PUBLIC_API_URL`이 올바른 백엔드 URL로 설정되었는지 확인
- 백엔드 `CORS_ORIGIN`에 프론트엔드 URL이 포함되어 있는지 확인
- 브라우저 개발자 도구 → Network 탭에서 실제 요청 URL 확인

### 3. 이메일 인증 코드가 전송되지 않음
- Gmail 앱 비밀번호를 사용하고 있는지 확인 (일반 비밀번호 X)
- `SMTP_EMAIL`과 `SMTP_PASSWORD`가 올바르게 설정되었는지 확인
- Gmail에서 "보안 수준이 낮은 앱의 액세스" 허용

### 4. 빌드 실패
- `backend/node_modules` 및 `frontend/node_modules` 삭제 후 재시도
- Railway 로그에서 정확한 에러 메시지 확인
- `package.json`의 dependencies 확인

## 📊 배포 후 모니터링

Railway Dashboard에서 다음을 모니터링할 수 있습니다:

- **Deployments**: 배포 기록 및 로그
- **Metrics**: CPU, 메모리, 네트워크 사용량
- **Logs**: 실시간 애플리케이션 로그

## 💰 비용 안내

Railway는 다음을 제공합니다:
- **Free Tier**: 월 $5 크레딧 (약 500시간 실행)
- **Developer Plan**: 월 $5 (월 $5 크레딧 포함)

소규모 프로젝트의 경우 Free Tier로도 충분합니다.

## 🔄 자동 배포

GitHub에 코드를 푸시하면 Railway가 자동으로:
1. 변경 사항 감지
2. 빌드 실행
3. 새 버전 배포

더 이상 수동 배포가 필요하지 않습니다!

## 📝 다음 단계

배포가 완료되면:
- [ ] 커스텀 도메인 연결 (선택사항)
- [ ] 데이터베이스 추가 (PostgreSQL 권장)
- [ ] 모니터링 설정 (Sentry 등)
- [ ] SSL 인증서 자동 적용 (Railway가 자동 처리)

## 🔗 유용한 링크

- [Railway 문서](https://docs.railway.app/)
- [Railway Discord](https://discord.gg/railway)
- [프로젝트 GitHub](https://github.com/hamudo271/smartrader)
