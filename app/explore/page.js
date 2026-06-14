'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { loadTrips, upsertTrip, uid } from '../../lib/store';

const SAMPLE = [
  { id: 'pub1', title: '전주 한옥마을 1박2일 감성코스', region: '전주', tags:['감성','식도락'], likes: 128 },
  { id: 'pub2', title: '강릉 바다 카페 투어', region: '강릉', tags:['힐링','카페'], likes: 94 },
  { id: 'pub3', title: '부산 다이나믹 2박3일', region: '부산', tags:['스포츠','야경'], likes: 211 },
];

export default function Explore() {
  const [mine, setMine] = useState([]);
  useEffect(() => setMine(loadTrips()), []);

  const importTrip = (p) => {
    const t = { id: uid('trip'), title: p.title + ' (복제)', region: p.region,
      startDate: new Date().toISOString().slice(0,10),
      endDate: new Date(Date.now()+86400000).toISOString().slice(0,10),
      transportPref: 'transit',
      days: [{ date: new Date().toISOString().slice(0,10), blocks: [] }] };
    upsertTrip(t); alert('내 일정으로 가져왔어요!');
  };

  return (
    <main className="max-w-md mx-auto px-5 pb-16">
      <header className="pt-6 pb-4 flex items-center gap-3">
        <Link href="/" className="text-sky-700">←</Link>
        <h1 className="font-bold">여행계획 둘러보기</h1>
      </header>
      <div className="space-y-3">
        {SAMPLE.map(p => (
          <div key={p.id} className="rounded-card bg-white p-4 shadow-sky">
            <div className="font-semibold">{p.title}</div>
            <div className="text-xs text-ink-900/50 mt-1">{p.region} · ♥ {p.likes}</div>
            <div className="flex gap-1 mt-2">
              {p.tags.map(t => <span key={t} className="text-xs bg-sky-100 text-sky-700 px-2 py-0.5 rounded-full">#{t}</span>)}
            </div>
            <button onClick={() => importTrip(p)} className="mt-3 w-full bg-sky-500 text-white rounded-lg py-2 text-sm font-medium">가져오기 (내 일정으로 복제)</button>
          </div>
        ))}
      </div>
    </main>
  );
}
