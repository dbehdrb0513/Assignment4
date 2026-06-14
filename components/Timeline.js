'use client';
import { useRef, useState } from 'react';
import { BLOCK_TYPES, PX_PER_MIN, GRID_MIN } from '../lib/constants';
import { uid } from '../lib/store';

const DAY_MIN = 24*60;
const snap = (m) => Math.round(m/GRID_MIN)*GRID_MIN;

export default function Timeline({ trip, setTrip, tray, setTray, transport, onSave }) {
  const [dayIdx, setDayIdx] = useState(0);
  const [drag, setDrag] = useState(null); // {blockId, mode:'move'|'resize', offset}
  const colRef = useRef(null);
  const day = trip.days[dayIdx];

  const updateDay = (blocks) => {
    const days = trip.days.map((d,i)=> i===dayIdx ? {...d, blocks} : d);
    setTrip({ ...trip, days });
  };

  // 트레이 카드 → 타임라인 배치
  const placeCard = (card, startMin) => {
    const t = BLOCK_TYPES[card.category] || BLOCK_TYPES.free;
    const block = {
      blockId: uid('blk'), type: 'place', btype: card.category || 'free',
      category: card.category, title: card.name, place: card.place,
      startMin: snap(startMin), durationMin: 60, locked: false,
    };
    updateDay([...day.blocks, block]);
    setTray(tray.filter(c=>c.id!==card.id));
  };

  const addCustom = (btype) => {
    const t = BLOCK_TYPES[btype];
    updateDay([...day.blocks, {
      blockId: uid('blk'), type: btype==='move'?'move':(btype==='sleep'?'sleep':'free'),
      btype, category: t.cat, title: t.label, startMin: 9*60, durationMin: btype==='sleep'?420:60, locked:false,
    }]);
  };

  // 좌표 → 분
  const yToMin = (clientY) => {
    const rect = colRef.current.getBoundingClientRect();
    return Math.max(0, Math.min(DAY_MIN, (clientY - rect.top)/PX_PER_MIN));
  };

  const onTrayDrop = (e) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('cardId');
    const card = tray.find(c=>c.id===id);
    if (card) placeCard(card, yToMin(e.clientY));
  };

  // 블록 이동/리사이즈
  const startDrag = (e, b, mode) => {
    e.stopPropagation();
    setDrag({ blockId: b.blockId, mode, startY: e.clientY, origStart: b.startMin, origDur: b.durationMin });
  };
  const onMove = (e) => {
    if (!drag) return;
    const dMin = (e.clientY - drag.startY)/PX_PER_MIN;
    updateDay(day.blocks.map(b => {
      if (b.blockId !== drag.blockId || b.locked) return b;
      if (drag.mode === 'move') return { ...b, startMin: Math.max(0, snap(drag.origStart + dMin)) };
      return { ...b, durationMin: Math.max(GRID_MIN, snap(drag.origDur + dMin)) };
    }));
  };
  const endDrag = () => setDrag(null);

  const removeBlock = (id) => updateDay(day.blocks.filter(b=>b.blockId!==id));
  const toggleLock = (id) => updateDay(day.blocks.map(b=>b.blockId===id?{...b,locked:!b.locked}:b));

  // 이동시간 자동 계산 → 이동 블록 제안
  const sorted = [...day.blocks].sort((a,b)=>a.startMin-b.startMin);
  const suggestMove = async (a, b) => {
    if (!a.place || !b.place) return;
    const r = await fetch('/api/directions', { method:'POST',
      body: JSON.stringify({ from: a.place, to: b.place, mode: transport }) });
    const d = await r.json();
    updateDay([...day.blocks, {
      blockId: uid('blk'), type:'move', btype:'move', category:null,
      title:`이동 ${d.durationMin}분`, startMin: a.startMin + a.durationMin,
      durationMin: d.durationMin, move:{ from:a.place, to:b.place, mode:transport, durationMin:d.durationMin },
      locked:false,
    }]);
  };

  // 충돌 검사
  const conflicts = new Set();
  for (let i=0;i<sorted.length;i++) for (let j=i+1;j<sorted.length;j++) {
    const A=sorted[i],B=sorted[j];
    if (A.startMin < B.startMin+B.durationMin && B.startMin < A.startMin+A.durationMin) {
      conflicts.add(A.blockId); conflicts.add(B.blockId);
    }
  }

  const finish = () => { onSave(trip); };

  return (
    <div className="grid md:grid-cols-[260px_1fr] gap-4">
      {/* 좌측 트레이 */}
      <aside className="bg-sky-100 rounded-card p-3 h-fit">
        <div className="flex gap-2 mb-3">
          {trip.days.map((d,i)=>(
            <button key={d.date} onClick={()=>setDayIdx(i)}
              className={`flex-1 py-1.5 rounded-lg text-xs ${i===dayIdx?'bg-sky-500 text-white':'bg-white'}`}>{d.date.slice(5)}</button>
          ))}
        </div>
        <h3 className="text-sm font-semibold mb-2">블록 트레이</h3>
        <div className="space-y-2 mb-3">
          {tray.map(c=>{
            const t=BLOCK_TYPES[c.category]||BLOCK_TYPES.free;
            return (
              <div key={c.id} draggable onDragStart={e=>e.dataTransfer.setData('cardId',c.id)}
                className="text-sm rounded-block px-3 py-2 text-white cursor-grab active:cursor-grabbing" style={{background:t.color}}>
                {t.icon} {c.name}
              </div>
            );
          })}
          {tray.length===0 && <p className="text-xs text-ink-900/50">드래그하여 우측에 배치</p>}
        </div>
        <h3 className="text-sm font-semibold mb-2">＋ 새 블록</h3>
        <div className="grid grid-cols-3 gap-1">
          {['move','sleep','free'].map(k=>(
            <button key={k} onClick={()=>addCustom(k)} className="text-xs py-1.5 rounded-lg bg-white">{BLOCK_TYPES[k].icon}{BLOCK_TYPES[k].label}</button>
          ))}
        </div>
        <button onClick={finish} className="w-full mt-4 py-2.5 rounded-xl bg-sky-500 text-white font-semibold">완성 · 저장하기</button>
      </aside>

      {/* 우측 타임라인 */}
      <div className="bg-white rounded-card p-3 shadow-sky">
        <div className="text-xs text-ink-900/50 mb-2">드래그=이동 · 하단 핸들=시간 조절 · 인접 장소는 '이동 추가' 제안</div>
        <div ref={colRef} onDrop={onTrayDrop} onDragOver={e=>e.preventDefault()}
          onMouseMove={onMove} onMouseUp={endDrag} onMouseLeave={endDrag}
          className="relative border-l border-sky-100" style={{ height: DAY_MIN*PX_PER_MIN }}>
          {Array.from({length:25}).map((_,h)=>(
            <div key={h} className="absolute left-0 right-0 border-t border-sky-50 text-[10px] text-ink-900/30 pl-1"
              style={{ top: h*60*PX_PER_MIN }}>{String(h).padStart(2,'0')}</div>
          ))}
          {day.blocks.map(b=>{
            const t=BLOCK_TYPES[b.btype]||BLOCK_TYPES.free;
            const bad=conflicts.has(b.blockId);
            return (
              <div key={b.blockId}
                onMouseDown={e=>startDrag(e,b,'move')}
                className={`absolute left-10 right-2 rounded-block text-white px-2 py-1 select-none cursor-grab shadow ${bad?'ring-2 ring-red-500':''}`}
                style={{ top: b.startMin*PX_PER_MIN, height: Math.max(24, b.durationMin*PX_PER_MIN), background: t.color, opacity: b.type==='move'?0.85:1 }}>
                <div className="flex justify-between items-start text-[11px]">
                  <span className="font-semibold">{t.icon} {b.title}</span>
                  <span className="flex gap-1">
                    <button onClick={e=>{e.stopPropagation();toggleLock(b.blockId);}}>{b.locked?'🔒':'🔓'}</button>
                    <button onClick={e=>{e.stopPropagation();removeBlock(b.blockId);}}>🗑️</button>
                  </span>
                </div>
                <div className="text-[10px] opacity-90">{fmt(b.startMin)} · {b.durationMin}m</div>
                <div onMouseDown={e=>startDrag(e,b,'resize')}
                  className="absolute bottom-0 left-0 right-0 h-2 cursor-ns-resize bg-white/30 rounded-b-block" />
              </div>
            );
          })}
        </div>

        {/* 이동시간 자동 제안 */}
        {sorted.length>1 && (
          <div className="mt-3 space-y-1">
            {sorted.slice(0,-1).map((a,i)=>{
              const b=sorted[i+1];
              if(a.type==='move'||b.type==='move'||!a.place||!b.place) return null;
              return (
                <button key={a.blockId+b.blockId} onClick={()=>suggestMove(a,b)}
                  className="text-xs rounded-full bg-sky-100 text-sky-700 px-3 py-1.5">
                  🚶 {a.title} → {b.title} 이동 블록 추가
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
function fmt(m){const h=String(Math.floor(m/60)).padStart(2,'0');const mm=String(Math.round(m)%60).padStart(2,'0');return `${h}:${mm}`;}
