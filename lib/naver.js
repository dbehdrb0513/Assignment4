// 네이버지도 웹 URL 빌더 (당일 모드 블록 탭 연결)
export function placeUrl(place) {
  if (!place) return 'https://map.naver.com';
  const q = encodeURIComponent(place.name || place.title || '');
  return `https://map.naver.com/v5/search/${q}`;
}

export function directionsUrl(from, to, mode = 'transit') {
  // mode: transit | car | walk  (taxi -> car 근사)
  const m = mode === 'taxi' ? 'car' : mode;
  if (!from || !to) return 'https://map.naver.com';
  const s = `${from.lng},${from.lat},${encodeURIComponent(from.name)}`;
  const d = `${to.lng},${to.lat},${encodeURIComponent(to.name)}`;
  return `https://map.naver.com/v5/directions/${s}/${d}/-/${m}`;
}
