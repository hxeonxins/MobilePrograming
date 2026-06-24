// bolls.life Bible API — 개역한글(KRV) 무료, API 키 불필요
const BASE = 'https://bolls.life';
const TRANSLATION = 'KRV';

export type BibleBook = { id: number; name: string; chapters: number };
export type Verse = { n: number; t: string };
export type ChapterContent = { title: string; verses: Verse[] };

const booksCache: BibleBook[] | null = null;
const chaptersCache = new Map<string, Verse[]>();

let _booksCache: BibleBook[] | null = null;

async function apiFetch(path: string): Promise<any> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`성경 서버 오류 (${res.status})`);
  return res.json();
}

export async function fetchBooks(): Promise<BibleBook[]> {
  if (_booksCache) return _booksCache;
  const data: { bookid: number; name: string; chapters: number }[] =
    await apiFetch(`/get-books/${TRANSLATION}/`);
  _booksCache = data.map((b) => ({ id: b.bookid, name: b.name, chapters: b.chapters }));
  return _booksCache;
}

export async function fetchChapterContent(
  bookId: number,
  chapterNum: number,
  bookName: string,
): Promise<ChapterContent> {
  const key = `${bookId}/${chapterNum}`;
  if (chaptersCache.has(key)) {
    return { title: `${bookName} ${chapterNum}장`, verses: chaptersCache.get(key)! };
  }

  const data: { verse: number; text: string }[] =
    await apiFetch(`/get-chapter/${TRANSLATION}/${bookId}/${chapterNum}/`);

  const verses: Verse[] = data.map((v) => ({ n: v.verse, t: v.text }));
  chaptersCache.set(key, verses);
  return { title: `${bookName} ${chapterNum}장`, verses };
}
