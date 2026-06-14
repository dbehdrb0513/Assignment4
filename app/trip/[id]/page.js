'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { getTrip } from '../../../lib/store';
import { BLOCK_TYPES, PX_PER_MIN } from '../../../lib/constants';
import { placeUrl, directionsUrl } from '../../../lib/naver';

export default function TripDetail() {
  const { id } = useParams();
  const [trip, setTrip] = useState(null);
  const [dayIdx, setDayIdx] = useState(0);

  useEffect(() => setTrip(getTrip(id)), [id]);
  if (!trip) return <main className="p-8">불러오는 중...</main>;
  const day = trip.days[dayIdx];

  const openBlock = (b, prev) => {
    if (b.type === 'move') {
      const from = prev?.place || { lat: b.move?.fromLat, lng: b.move?.fromLng, name: '출발' };
      const to = b.move?.to || {};
      window.open(directionsUrl(from, to, b.move?.mode || trip.transportPref), '_blank');
    } else {
      window.open(placeUrl(b.place || { name: b.title }), '_blank');
    }
  };

  const altReco = async (b) => {
    const r = await fetch('/api/recommend', { method: 'POST',
      body: JSON.stringify({ region: trip.region, category: b.category, near: true }) });
    const d = await r.json();
    alert('근처 대안 추천:\n' + d.cards.slice(0,3).map(c => '· ' + c.name).join('\n'));
  };

  return (
    <main className="max-w-md mx-auto px-4 pb-16">
      <header className="pt-6 pb-3 flex items-center justify-between">
        <Link href="/" className="text-sky-700">←</Link>
        <h1 className="font-bold">{trip.title}</h1>
        <span className="text-xs text-ink-900/50">여행 모드</span>
      </header>

      <div className="flex gap-2 mb-4">
        {trip.days.map((d, i) => (
          <button key={d.date} onClick={() => setDayIdx(i)}
            className={`px-3 py-1.5 rounded-full text-sm ${i===dayIdx?'bg-sky-500 text-white':'bg-sky-100 text-sky-700'}`}>
            {d.date.slice(5)}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {day.blocks.length === 0 && <p className="text-sm text-ink-900/50">이 날 배치된 블록이 없어요.</p>}
        {[...day.blocks].sort((a,b)=>a.startMin-b.startMin).map((b, i, arr) => {
          const t = BLOCK_TYPES[b.btype] || BLOCK_TYPES.free;
          return (
            <div key={b.blockId} className="rounded-block p-3 text-white shadow-sky"
              style={{ background: t.color, minHeight: Math.max(48, b.durationMin*PX_PER_MIN*0.5) }}>
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-xs opacity-90">{fmt(b.startMin)} · {b.durationMin}분</div>
                  <div className="font-bold">{t.icon} {b.title}</div>
                </div>
                <div className="flex flex-col gap-1">
                  <button onClick={() => openBlock(b, arr[i-1])}
                    className="text-xs bg-white/25 rounded px-2 py-1">지도</button>
                  {b.type !== 'move' && (
                    <button onClick={() => altReco(b)} className="text-xs bg-white/25 rounded px-2 py-1">대안</button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
function fmt(m){const h=String(Math.floor(m/60)).padStart(2,'0');const mm=String(m%60).padStart(2,'0');return `${h}:${mm}`;}
