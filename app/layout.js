import './globals.css';

export const metadata = {
  title: 'TripBlocks — 블록형 여행 플래너',
  description: 'AI 추천 + 블록 시간표 + 네이버지도 연계 올인원 여행 플래너',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
