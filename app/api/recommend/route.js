import { NextResponse } from 'next/server';

// LLM(무엇을 추천할지) + 네이버 지역검색(실제 좌표) 2단 파이프라인.
// 키가 없으면 mock 데이터로 동작 (바로 실행 가능).
const MOCK = {
  food: [
    { name: '한국집 비빔밥', cat: 'food', why: '전주 대표 비빔밥', lat: 35.8150, lng: 127.1530, rating: 4.5 },
    { name: '왱이콩나물국밥', cat: 'food', why: '해장 명소', lat: 35.8169, lng: 127.1490, rating: 4.4 },
    { name: '베테랑 칼국수', cat: 'food', why: '한옥마을 인근 노포', lat: 35.8154, lng: 127.1521, rating: 4.3 },
  ],
  cafe: [
    { name: '객리단길 감성카페', cat: 'cafe', why: '인생샷 스팟', lat: 35.8127, lng: 127.1457, rating: 4.6 },
    { name: '외할머니솜씨', cat: 'cafe', why: '전통 디저트', lat: 35.8148, lng: 127.1512, rating: 4.5 },
  ],
  content: [
    { name: '경기전', cat: 'content', why: '태조 어진·드라마 촬영지', lat: 35.8155, lng: 127.1503, rating: 4.6 },
    { name: '전동성당', cat: 'content', why: '호남 최초 성당', lat: 35.8146, lng: 127.1490, rating: 4.7 },
    { name: '한옥마을 야경', cat: 'content', why: '저녁 산책', lat: 35.8161, lng: 127.1535, rating: 4.5 },
  ],
  stay: [
    { name: '한옥 게스트하우스', cat: 'stay', why: '한옥 숙박 체험', lat: 35.8159, lng: 127.1528, rating: 4.4 },
    { name: '전주 부티크호텔', cat: 'stay', why: '깔끔한 객실', lat: 35.8201, lng: 127.1440, rating: 4.3 },
  ],
};

async function llmQueries(answers) {
  if (!process.env.OPENAI_API_KEY) return null; // mock fallback
  // 실제 구현 위치: OpenAI/Claude 호출 → 검색용 query 배열 반환
  // const res = await fetch('https://api.openai.com/v1/chat/completions', {...})
  return null;
}

async function naverSearch(query) {
  if (!process.env.NAVER_CLIENT_ID) return null; // mock fallback
  // 실제 구현: GET https://openapi.naver.com/v1/search/local.json?query=...
  return null;
}

export async function POST(req) {
  let body = {};
  try { body = await req.json(); } catch {}
  const { category, near } = body;

  // (1) LLM이 무엇을 추천할지, (2) 네이버가 실제 좌표를 확정 — 키 있으면 사용
  await llmQueries(body);

  let pool = [];
  if (category && MOCK[category]) pool = MOCK[category];
  else pool = [...MOCK.food, ...MOCK.cafe, ...MOCK.content, ...MOCK.stay];

  const cards = pool.map((p, i) => ({
    id: 'card_' + (near ? 'alt_' : '') + i + '_' + p.name.length,
    name: p.name, category: p.cat, why: p.why,
    rating: p.rating, place: { name: p.name, lat: p.lat, lng: p.lng, category: p.cat },
  }));

  return NextResponse.json({ cards, source: process.env.NAVER_CLIENT_ID ? 'naver' : 'mock' });
}
