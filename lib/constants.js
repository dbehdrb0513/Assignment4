export const SKY = {
  bg: '#EAF6FF', panel: '#CDEBFF', accent: '#7FCBFF',
  primary: '#2BA3F2', primaryDark: '#1573C4', ink: '#0E2A3B',
};

export const BLOCK_TYPES = {
  food:    { label: '음식', color: '#FF8A5B', icon: '🍜', cat: 'food' },
  cafe:    { label: '카페', color: '#C58BFF', icon: '☕', cat: 'cafe' },
  content: { label: '콘텐츠', color: '#3FC8A0', icon: '🎡', cat: 'content' },
  stay:    { label: '숙소', color: '#5B7BFF', icon: '🛏️', cat: 'stay' },
  move:    { label: '이동', color: '#9AA7B2', icon: '🚶', cat: null },
  sleep:   { label: '수면', color: '#6E7CA0', icon: '😴', cat: null },
  free:    { label: '자유', color: '#C9D4DE', icon: '✨', cat: null },
};

export const TRANSPORT = [
  { id: 'transit', label: '대중교통' },
  { id: 'car', label: '자동차' },
  { id: 'taxi', label: '택시 우선' },
  { id: 'walk', label: '도보' },
];

export const STYLES = ['힐링','등산','다이나믹 스포츠','식도락','쇼핑','문화/역사','감성카페','기타'];

export const GRID_MIN = 30;       // 1 그리드 = 30분
export const PX_PER_MIN = 1.2;    // 타임라인 픽셀 환산
