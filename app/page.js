'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { loadTrips } from '../lib/store';

export default function Home() {
  const [trips, setTrips] = useState([]);
  useEffect(() => setTrips(loadTrips()), []);

  const dday = (d) => {
    const diff = Math.ceil((new Date(d) - new Date()) / 86400000);
    return diff >= 0 ? `D-${diff}` : `D+${-diff}`;
  };

  return (
    <main className="max-w-md mx-auto px-5 pb-16">
      <header className="pt-8 pb-4">
        <h1 className="text-2xl font-bold text-sky-700">TripBlocks ☁️</h1>
        <p className="text-sm text-ink-900/60 mt-1">블록으로 조립하는 국내 여행 계획</p>
      </header>

      <Link href="/create" className="block rounded-card bg-sky-500 text-white p-6 shadow-sky active:scale-[.99] transition">
        <div className="text-lg font-bold">＋ 새로운 여행 계획</div>
        <div className="text-sm opacity-90 mt-1">질문 5개로 시작 → AI 추천 → 블록 시간표</div>
      </Link>

      <section className="mt-8">
        <h2 className="font-semibold mb-3">예정된 여행 계획</h2>
        {trips.length === 0 && <p className="text-sm text-ink-900/50">아직 계획이 없어요. 새 여행을 시작해보세요.</p>}
        <div className="space-y-3">
          {trips.map(t => (
            <Link key={t.id} href={`/trip/${t.id}`} className="flex items-center justify-between rounded-card bg-white p-4 shadow-sky">
              <div>
                <div className="font-semibold">{t.title}</div>
                <div className="text-xs text-ink-900/50">{t.region} · {t.startDate} ~ {t.endDate}</div>
              </div>
              <span className="text-xs font-bold bg-sky-100 text-sky-700 px-2 py-1 rounded-full">{dday(t.startDate)}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-semibold mb-3">다른 사람들 여행 계획</h2>
        <Link href="/explore" className="block rounded-card bg-sky-100 p-4 text-sky-700 font-medium">
          여행계획 둘러보기 →
        </Link>
      </section>
    </main>
  );
}
