'use client';
import { useEffect, useState } from 'react';
import { BLOCK_TYPES } from '../lib/constants';

export default function RecommendList({ answers, tray, onAdd, onNext }) {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [source, setSource] = useState('');

  const fetchReco = async (extra={}) => {
    setLoading(true);
    const r = await fetch('/api/recommend', { method:'POST',
      body: JSON.stringify({ ...answers, ...extra }) });
    const d = await r.json();
    setCards(d.cards); setSource(d.source); setLoading(false);
  };
  useEffect(() => { fetchReco(); }, []);

  const ask = async () => {
    if (!q.trim()) return;
    await fetchReco({ query: q });
    setQ('');
  };

  return (
    <div className="grid md:grid-cols-[1fr_280px] gap-4">
      <div>
        <div className="flex gap-2 mb-3">
          <input value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&ask()}
            placeholder="AI에게 더 물어보기 (예: 비 오면 갈 실내 콘텐츠)"
            className="flex-1 rounded-lg p-3 bg-white shadow-sky outline-none text-sm" />
          <button onClick={ask} className="px-4 rounded-lg bg-sky-500 text-white text-sm">질문</button>
        </div>
        <p className="text-xs text-ink-900/40 mb-2">데이터 소스: {source || '...'} (키 미설정 시 mock)</p>
        {loading ? <p className="text-sm">추천을 불러오는 중...</p> : (
          <div className="grid sm:grid-cols-2 gap-3">
            {cards.map(c => {
              const t = BLOCK_TYPES[c.category] || BLOCK_TYPES.free;
              const added = tray.find(x=>x.id===c.id);
              return (
                <div key={c.id} className="rounded-card bg-white shadow-sky overflow-hidden">
                  <div className="h-20" style={{ background: t.color+'33' }} />
                  <div className="p-3">
                    <span className="text-xs px-2 py-0.5 rounded-full text-white" style={{background:t.color}}>{t.icon} {t.label}</span>
                    <div className="font-semibold mt-1">{c.name}</div>
                    <div className="text-xs text-ink-900/50">⭐ {c.rating} · {c.why}</div>
                    <div className="flex gap-2 mt-2">
                      <button disabled={added} onClick={()=>onAdd(c)}
                        className="flex-1 text-sm rounded-lg py-1.5 bg-sky-500 text-white disabled:opacity-40">
                        {added ? '담음 ✓' : '＋ 블록 추가'}
                      </button>
                      <a href={`https://map.naver.com/v5/search/${encodeURIComponent(c.name)}`} target="_blank"
                        className="text-sm rounded-lg py-1.5 px-3 bg-sky-100 text-sky-700">지도</a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <aside className="bg-sky-100 rounded-card p-3 h-fit sticky top-4">
        <h3 className="font-semibold text-sm mb-2">블록 트레이 ({tray.length})</h3>
        <div className="space-y-2 max-h-[50vh] overflow-auto no-scrollbar">
          {tray.map(c => {
            const t = BLOCK_TYPES[c.category] || BLOCK_TYPES.free;
            return <div key={c.id} className="text-sm rounded-block px-3 py-2 text-white" style={{background:t.color}}>{t.icon} {c.name}</div>;
          })}
          {tray.length===0 && <p className="text-xs text-ink-900/50">추천에서 블록을 담아보세요.</p>}
        </div>
        <button disabled={tray.length===0} onClick={onNext}
          className="w-full mt-3 py-2.5 rounded-xl bg-sky-500 text-white font-semibold disabled:opacity-40">
          시간표로 →
        </button>
      </aside>
    </div>
  );
}
