// App data. In production, replace these with API calls.

export type Prayer = { id: string; tag: string; text: string; when: string; who: string; reactions: number };
export type Bookmark = { id: string; title: string; who: string; color: string };

export const initialPrayers: Prayer[] = [
  { id: 'mock-1', tag: '묵상', text: '수고하고 무거운 짐 진 자들아 다 내게로 오라. 오늘 이 말씀이 위로가 됐어요.', when: '방금 전', who: '이서연', reactions: 3 },
  { id: 'mock-2', tag: '기도', text: '마음이 무거운 밤이에요. 잠 못 드는 누군가를 위해 같이 기도해요.', when: '12분 전', who: '박준혁', reactions: 1 },
  { id: 'mock-3', tag: '기도', text: '오늘 하루도 무사히 지켜주심에 감사드립니다.', when: '1시간 전', who: '최유나', reactions: 0 },
  { id: 'mock-4', tag: '묵상', text: '작은 불씨 하나가 이렇게 따뜻하네요. 우리 공동체도 그랬으면.', when: '3시간 전', who: '김도현', reactions: 0 },
];

export const bookmarks: Record<string, Bookmark> = {
  m1: { id: 'm1', title: '엄마 건강 회복을 위해', who: '익명', color: '#F2A65A' },
  m2: { id: 'm2', title: '수능 준비 잘 되게 해주세요', who: '익명', color: '#E88B7D' },
  m3: { id: 'm3', title: '청년부에 부흥이 있기를', who: '지민', color: '#8FB3C9' },
  m4: { id: 'm4', title: '면접 앞두고 평안 주시길', who: '익명', color: '#B79BCB' },
};

export const initialCounts: Record<string, number> = { m1: 12, m2: 8, m3: 23, m4: 5 };

