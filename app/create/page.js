'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Onboarding from '../../components/Onboarding';
import RecommendList from '../../components/RecommendList';
import Timeline from '../../components/Timeline';
import { upsertTrip, uid } from '../../lib/store';

export default function CreatePage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState(null);
  const [tray, setTray] = useState([]);     // 블록 트레이 (장소 후보)
  const [trip, setTrip] = useState(null);

  const onOnboardingDone = (a) => {
    setAnswers(a);
    const days = enumerateDays(a.startDate, a.endDate);
    setTrip({
      id: uid('trip'), title: `${a.region} ${days.length}일`, region: a.region,
      startDate: a.startDate, endDate: a.endDate, transportPref: a.transport,
      days: days.map(d => ({ date: d, blocks: [] })),
    });
    setStep(2);
  };

  const addToTray = (card) => {
    if (tray.find(c => c.id === card.id)) return;
    setTray([...tray, card]);
  };

  const saveAndGo = (finalTrip) => {
    upsertTrip(finalTrip);
    router.push(`/trip/${finalTrip.id}`);
  };

  return (
    <main className="max-w-6xl mx-auto px-4 pb-20">
      <Stepper step={step} />
      {step === 1 && <Onboarding onDone={onOnboardingDone} />}
      {step === 2 && (
        <RecommendList answers={answers} tray={tray} onAdd={addToTray}
          onNext={() => setStep(3)} />
      )}
      {step === 3 && trip && (
        <Timeline trip={trip} setTrip={setTrip} tray={tray} setTray={setTray}
          transport={answers.transport} onSave={saveAndGo} />
      )}
    </main>
  );
}

function Stepper({ step }) {
  const labels = ['질문', '추천 선택', '시간표'];
  return (
    <div className="flex gap-2 py-5">
      {labels.map((l, i) => (
        <div key={l} className={`flex-1 text-center text-xs py-2 rounded-full ${step === i+1 ? 'bg-sky-500 text-white' : 'bg-sky-100 text-sky-700'}`}>{i+1}. {l}</div>
      ))}
    </div>
  );
}

function enumerateDays(s, e) {
  const out = []; let cur = new Date(s); const end = new Date(e);
  while (cur <= end) { out.push(cur.toISOString().slice(0,10)); cur.setDate(cur.getDate()+1); }
  return out;
}
