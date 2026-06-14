import { NextResponse } from 'next/server';

// 두 좌표 + 이동수단 → 소요시간(분). 네이버 Directions 키 없으면 추정값.
function haversineKm(a, b) {
  const R = 6371, toR = d => d*Math.PI/180;
  const dLat = toR(b.lat-a.lat), dLng = toR(b.lng-a.lng);
  const x = Math.sin(dLat/2)**2 + Math.cos(toR(a.lat))*Math.cos(toR(b.lat))*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1-x));
}
const SPEED = { walk: 4.5, transit: 18, car: 30, taxi: 30 }; // km/h

export async function POST(req) {
  let body = {};
  try { body = await req.json(); } catch {}
  const { from, to, mode = 'transit' } = body;
  if (!from || !to) return NextResponse.json({ durationMin: 10, source: 'default' });

  // 실제 연동 지점: 네이버 Directions API (driving). 대중교통은 ODsay 등 검토.
  const km = haversineKm(from, to);
  const speed = SPEED[mode] || SPEED.transit;
  const base = (km / speed) * 60;
  const overhead = mode === 'transit' ? 6 : mode === 'walk' ? 1 : 3;
  const durationMin = Math.max(3, Math.round((base + overhead) / 1) );
  return NextResponse.json({ durationMin, km: +km.toFixed(2), mode, source: 'estimate' });
}
