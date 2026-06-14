# TripBlocks ☁️ — 블록형 국내 여행 플래너 (Next.js)

AI 추천 → 블록 시간표 조립 → 네이버지도 연계를 한 앱에서. PRD(README PRD v1.0) 구현체.

## 빠른 시작
```bash
npm install
npm run dev
# http://localhost:3000
```
> API 키가 없어도 **mock 데이터로 바로 실행**됩니다. 실제 연동 시 `.env.local` 설정.

## 폴더 구조
```
tripblocks/
├─ package.json
├─ next.config.js
├─ tailwind.config.js
├─ postcss.config.js
├─ .env.local.example
├─ app/
│  ├─ layout.js              # 루트 레이아웃
│  ├─ globals.css            # Tailwind + sky 테마
│  ├─ page.js                # P1 시작화면
│  ├─ create/page.js         # P2 새 여행(온보딩→추천→시간표)
│  ├─ trip/[id]/page.js      # P3 여행모드(블록 탭→네이버지도)
│  ├─ explore/page.js        # P4 둘러보기/가져오기
│  └─ api/
│     ├─ recommend/route.js  # LLM+네이버 2단 추천 파이프라인(키 없으면 mock)
│     └─ directions/route.js # 이동시간 자동 계산(키 없으면 추정)
├─ components/
│  ├─ Onboarding.js          # 스타일/장소/컨셉/기간/이동수단
│  ├─ RecommendList.js       # 추천 카드 + AI 채팅 + 블록 트레이
│  └─ Timeline.js            # ★ 블록 컨트롤(드래그/리사이즈/충돌/이동제안)
└─ lib/
   ├─ constants.js           # 색상 토큰·블록 타입·그리드
   ├─ naver.js               # 네이버지도 URL 빌더(장소상세/길찾기)
   └─ store.js               # localStorage 영속(백엔드 DB 대체)
```

## 핵심 기능 매핑 (PRD)
| PRD | 구현 위치 |
| --- | --- |
| ① 블록 시스템(드래그·리사이즈·충돌·잠금·삭제) | `components/Timeline.js` |
| ② 이동시간 자동 계산 → 이동 블록 제안 | `Timeline.js` + `api/directions` |
| ③ AI 추천 + 네이버지도 표시 | `RecommendList.js` + `api/recommend` |
| ④ 당일 위치/상황 기반 대체 추천 | `trip/[id]/page.js` (대안 버튼) |
| ⑤ 공유/둘러보기/가져오기 | `explore/page.js` |
| 디자인(하늘색·직관성) | `tailwind.config.js`, `globals.css` |

## 블록 컨트롤 사용법
- **배치**: 좌측 트레이 카드를 우측 타임라인으로 드래그(30분 스냅).
- **시간 이동**: 블록 본문 드래그.
- **머무는 시간 조절**: 블록 하단 핸들 드래그(리사이즈).
- **잠금/삭제**: 블록 우상단 🔒 / 🗑️.
- **충돌**: 겹치면 빨간 외곽선.
- **이동 블록**: 인접 장소 블록 사이 '이동 추가' 칩 탭 → 회색 이동 블록 삽입.

## 환경변수 (.env.local)
```
OPENAI_API_KEY=               # LLM 추천 큐레이션 (미설정 시 mock)
NAVER_CLIENT_ID=              # 네이버 지역검색
NAVER_CLIENT_SECRET=
NEXT_PUBLIC_NAVER_MAP_CLIENT_ID=  # 지도 SDK(핀 표시 확장 시)
```
실제 연동 지점은 `api/recommend/route.js`의 `llmQueries()/naverSearch()`,
`api/directions/route.js`의 네이버 Directions 호출부에 주석으로 표시됨.

## 배포 (Vercel) — 업로드 후속조치
1. GitHub 저장소 생성 후 푸시:
   ```bash
   git init && git add . && git commit -m "init tripblocks"
   git branch -M main
   git remote add origin https://github.com/<you>/tripblocks.git
   git push -u origin main
   ```
2. https://vercel.com → **New Project** → 저장소 Import.
3. Framework: Next.js 자동 감지 → **Deploy**.
4. Project Settings → **Environment Variables** 에 위 키 추가 → Redeploy.
5. (선택) 커스텀 도메인 연결.

## 다음 단계 (프로덕션 확장)
- localStorage → PostgreSQL + PostGIS (Trip/Day/Block/Place 스키마, PRD 10.3).
- 네이버 지도 SDK로 추천 핀 실제 렌더, 딥링크 fallback.
- 소셜 로그인(카카오/네이버), 공유 링크 서버 발급.
- 추천/길찾기 결과 Redis 캐싱(쿼터 절약).
