import React from 'react';
import {
  View, Text, Pressable, ScrollView, StyleSheet,
  ActivityIndicator, Modal, FlatList,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors as c, fonts, shadowSticker } from '../theme';
import { fetchBooks, fetchChapterContent, BibleBook, ChapterContent } from '../services/bibleApi';

export default function Bible({ onClose }: { onClose: () => void }) {
  const [books, setBooks] = React.useState<BibleBook[]>([]);
  const [selectedBook, setSelectedBook] = React.useState<BibleBook | null>(null);
  const [chapNum, setChapNum] = React.useState(1);
  const [content, setContent] = React.useState<ChapterContent | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [showPicker, setShowPicker] = React.useState(false);

  const scrollRef = React.useRef<ScrollView>(null);

  // 책 목록 로드
  React.useEffect(() => {
    fetchBooks()
      .then((data) => {
        setBooks(data);
        if (data.length > 0) setSelectedBook(data[0]);
      })
      .catch((e: Error) => { setError(e.message); setLoading(false); });
  }, []);

  // 책이 바뀌면 1장으로 리셋
  React.useEffect(() => {
    setChapNum(1);
  }, [selectedBook]);

  // 장 내용 로드
  React.useEffect(() => {
    if (!selectedBook) return;
    setLoading(true);
    setError(null);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    fetchChapterContent(selectedBook.id, chapNum, selectedBook.name)
      .then(setContent)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [selectedBook, chapNum]);

  const title = content?.title ?? '불러오는 중...';
  const isFirst = chapNum <= 1;
  const isLast = selectedBook ? chapNum >= selectedBook.chapters : false;

  return (
    <View style={{ flex: 1, backgroundColor: c.biblePage }}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Pressable onPress={onClose} style={{ padding: 4 }}>
          <Svg width={22} height={22} viewBox="0 0 24 24">
            <Path d="M15 6l-6 6 6 6" stroke={c.ink} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </Pressable>
        <Pressable style={{ flex: 1, alignItems: 'center' }} onPress={() => setShowPicker(true)}>
          <Text style={{ fontFamily: fonts.gaegu, fontSize: 21, color: c.ink }}>{title}</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 12, color: c.meta2 }}>개역한글 · 탭해서 책 바꾸기</Text>
        </Pressable>
        <View style={{ width: 30 }} />
      </View>

      {/* 본문 */}
      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 26 }}
        showsVerticalScrollIndicator={false}
      >
        {loading && (
          <ActivityIndicator size="large" color={c.fire} style={{ marginTop: 60 }} />
        )}
        {!loading && error && (
          <View style={{ alignItems: 'center', marginTop: 60, paddingHorizontal: 16 }}>
            <Text style={{ fontFamily: fonts.body, fontSize: 15, color: c.accentText, textAlign: 'center', lineHeight: 26 }}>
              {error}
            </Text>
          </View>
        )}
        {!loading && content && (
          <>
            <Text style={{ fontFamily: fonts.gaegu, fontSize: 30, color: c.ink, marginBottom: 18 }}>
              {content.title}
            </Text>
            {content.verses.map((v) => (
              <Text
                key={v.n}
                style={{ fontFamily: fonts.body, fontSize: 17, lineHeight: 32, color: c.bibleText, marginBottom: 14 }}
              >
                <Text style={{ fontFamily: fonts.gaegu, fontSize: 14, color: c.accentText }}>{v.n} </Text>
                {v.t}
              </Text>
            ))}
          </>
        )}
        <View style={{ height: 24 }} />
      </ScrollView>

      {/* 이전/다음 장 */}
      <View style={styles.nav}>
        <Pressable
          style={[styles.navBtn, isFirst && styles.navBtnDisabled]}
          onPress={() => setChapNum((n) => Math.max(1, n - 1))}
          disabled={isFirst}
        >
          <Text style={[styles.navTxt, isFirst && { color: c.meta2 }]}>‹ 이전 장</Text>
        </Pressable>
        <Pressable
          style={[styles.navBtn, isLast && styles.navBtnDisabled]}
          onPress={() => setChapNum((n) => n + 1)}
          disabled={isLast}
        >
          <Text style={[styles.navTxt, isLast && { color: c.meta2 }]}>다음 장 ›</Text>
        </Pressable>
      </View>

      {/* 책 선택 모달 */}
      <Modal visible={showPicker} animationType="slide" onRequestClose={() => setShowPicker(false)}>
        <View style={{ flex: 1, backgroundColor: c.paperScreen }}>
          <View style={styles.pickerHeader}>
            <Text style={{ fontFamily: fonts.gaegu, fontSize: 24, color: c.ink }}>성경 책 선택</Text>
            <Pressable onPress={() => setShowPicker(false)} style={{ padding: 8 }}>
              <Text style={{ fontFamily: fonts.body, fontSize: 15, color: c.meta }}>닫기</Text>
            </Pressable>
          </View>
          <FlatList
            data={books}
            keyExtractor={(b) => String(b.id)}
            contentContainerStyle={{ paddingHorizontal: 18, paddingVertical: 12, paddingBottom: 40 }}
            renderItem={({ item }) => {
              const active = selectedBook?.id === item.id;
              return (
                <Pressable
                  style={[styles.bookItem, active && styles.bookItemActive]}
                  onPress={() => { setSelectedBook(item); setShowPicker(false); }}
                >
                  <Text style={[styles.bookName, active && styles.bookNameActive]}>{item.name}</Text>
                  <Text style={styles.bookChapters}>{item.chapters}장</Text>
                </Pressable>
              );
            }}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 52, paddingHorizontal: 18, paddingBottom: 12,
    backgroundColor: c.bibleHeader, borderBottomWidth: 2, borderColor: c.ink,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  nav: {
    paddingTop: 12, paddingHorizontal: 18, paddingBottom: 26,
    backgroundColor: c.bibleHeader, borderTopWidth: 2, borderColor: c.ink,
    flexDirection: 'row', gap: 12,
  },
  navBtn: {
    flex: 1, paddingVertical: 13, alignItems: 'center',
    backgroundColor: c.paperCard, borderWidth: 2, borderColor: c.ink,
    borderRadius: 14, ...shadowSticker,
  },
  navBtnDisabled: { backgroundColor: c.bibleRule, borderColor: c.cardBorder },
  navTxt: { fontFamily: fonts.gaegu, fontSize: 16, color: c.ink },
  pickerHeader: {
    paddingTop: 60, paddingHorizontal: 18, paddingBottom: 16,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderBottomWidth: 2, borderColor: c.ink, backgroundColor: c.bibleHeader,
  },
  bookItem: {
    paddingVertical: 14, paddingHorizontal: 14, borderRadius: 12,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: 8, borderWidth: 2, borderColor: c.cardBorder, backgroundColor: c.paperCard,
  },
  bookItemActive: { borderColor: c.fire, backgroundColor: c.warmWash },
  bookName: { fontFamily: fonts.gaegu, fontSize: 18, color: c.ink },
  bookNameActive: { color: c.accentText },
  bookChapters: { fontFamily: fonts.body, fontSize: 12, color: c.meta2 },
});
