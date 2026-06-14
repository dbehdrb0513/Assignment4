'use client';
import { useState } from 'react';
import { STYLES, TRANSPORT } from '../lib/constants';

export default function Onboarding({ onDone }) {
  const [styles, setStyles] = useState([]);
  const [region, setRegion] = useState('전주');
  const [concept, setConcept] = useState('');
  const [startDate, setStart] = useState('2026-08-20');
  const [endDate, setEnd] = useState('2026-08-21');
  const [transport, setTransport] = useState('transit');

  const toggle = (s) => setStyles(p => p.includes(s) ? p.filter(x=>x!==s) : [...p, s]);
  const valid = styles.length>0 && region && startDate && endDate && endDate>=startDate;

  return (
    <div className="max-w-md mx-auto space-y-6">
      <Field title="여행 스타일 (복수 선택)">
        <div className="flex flex-wrap gap-2">
          {STYLES.map(s => (
            <button key={s} onClick={()=>toggle(s)}
              className={`px-3 py-1.5 rounded-full text-sm ${styles.includes(s)?'bg-sky-500 text-white':'bg-white text-ink-900 shadow-sky'}`}>{s}</button>
          ))}
        </div>
      </Field>
      <Field title="장소">
        <input value={region} onChange={e=>setRegion(e.target.value)}
          className="w-full rounded-lg p-3 bg-white shadow-sky outline-none" placeholder="예: 전주" />
      </Field>
      <Field title="컨셉">
        <input value={concept} onChange={e=>setConcept(e.target.value)}
          className="w-full rounded-lg p-3 bg-white shadow-sky outline-none" placeholder="예: 한옥마을 감성" />
      </Field>
      <Field title="기간">
        <div className="flex items-center gap-2">
          <input type="date" value={startDate} onChange={e=>setStart(e.target.value)} className="flex-1 rounded-lg p-3 bg-white shadow-sky" />
          <span>~</span>
          <input type="date" value={endDate} onChange={e=>setEnd(e.target.value)} className="flex-1 rounded-lg p-3 bg-white shadow-sky" />
        </div>
      </Field>
      <Field title="이동수단">
        <div className="flex gap-2">
          {TRANSPORT.map(t => (
            <button key={t.id} onClick={()=>setTransport(t.id)}
              className={`flex-1 py-2 rounded-lg text-sm ${transport===t.id?'bg-sky-500 text-white':'bg-white shadow-sky'}`}>{t.label}</button>
          ))}
        </div>
      </Field>
      <button disabled={!valid}
        onClick={()=>onDone({ styles, region, concept, startDate, endDate, transport })}
        className="w-full py-3 rounded-xl bg-sky-500 text-white font-semibold disabled:opacity-40">
        AI 추천 받기 →
      </button>
    </div>
  );
}
function Field({ title, children }) {
  return (<div><h3 className="text-sm font-semibold mb-2">{title}</h3>{children}</div>);
}
