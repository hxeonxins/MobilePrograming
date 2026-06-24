import React from 'react';
import { View, Text, Pressable, StyleSheet, Dimensions, TextInput, ScrollView, Animated, Modal } from 'react-native';
import Svg, { Path, Circle, G } from 'react-native-svg';
import Scene from '../components/Scene';
import Sheet from '../components/Sheet';
import { colors as c, fonts, shadowSoft, shadowDock, shadowSticker } from '../theme';
import { Prayer, bookmarks, Bookmark } from '../data';
import { fetchBooks, BibleBook } from '../services/bibleApi';

const W = Dimensions.get('window').width;
const S = W / 390;

const TAGS = ['기도', '묵상', '감사', '회복', '완독'];

type SheetType = null | 'campfire' | 'church' | 'bookmark';

export default function Home({
  commName,
  commChurch,
  commChurchAddr,
  commChurchLat,
  commChurchLng,
  prayers,
  onAddPrayer,
  counts,
  prayed,
  onPray,
  reacted,
  onReact,
  checkedIn,
  onCheckIn,
  isAdmin,
  todayCheckins,
  notifications,
  notifUnread,
  onReadNotifs,
  onOpenBible,
}: {
  commName: string;
  commChurch: string;
  commChurchAddr?: string;
  commChurchLat?: number;
  commChurchLng?: number;
  prayers: Prayer[];
  onAddPrayer: (tag: string, text: string) => void;
  counts: Record<string, number>;
  prayed: Record<string, boolean>;
  onPray: (id: string) => void;
  reacted: Record<string, boolean>;
  onReact: (id: string) => void;
  checkedIn: boolean;
  onCheckIn: () => void;
  isAdmin: boolean;
  todayCheckins: { who: string; when: string }[];
  notifications: { text: string; time: string }[];
  notifUnread: boolean;
  onReadNotifs: () => void;
  onOpenBible: () => void;
}) {
  const [sheet, setSheet] = React.useState<SheetType>(null);
  const [showNotifModal, setShowNotifModal] = React.useState(false);
  const [sel, setSel] = React.useState<string>('m1');
  const [newTag, setNewTag] = React.useState('기도');
  const [newText, setNewText] = React.useState('');

  // 알림 토스트
  const toastOpacity = React.useRef(new Animated.Value(0)).current;
  const toastY = React.useRef(new Animated.Value(-80)).current;
  const [toastMsg, setToastMsg] = React.useState('');
  const toastTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    if (notifications.length === 0) return;
    setToastMsg(notifications[0].text);
    toastOpacity.setValue(0);
    toastY.setValue(-80);
    Animated.parallel([
      Animated.timing(toastOpacity, { toValue: 1, duration: 220, useNativeDriver: true }),
      Animated.spring(toastY, { toValue: 0, friction: 8, useNativeDriver: true }),
    ]).start();
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      Animated.parallel([
        Animated.timing(toastOpacity, { toValue: 0, duration: 220, useNativeDriver: true }),
        Animated.timing(toastY, { toValue: -80, duration: 220, useNativeDriver: true }),
      ]).start();
    }, 3500);
  }, [notifications.length]);

  // 완독 피커 상태
  const [readBooks, setReadBooks] = React.useState<BibleBook[]>([]);
  const [readBook, setReadBook] = React.useState<BibleBook | null>(null);
  const [chapText, setChapText] = React.useState('1');
  const [showInlineBooks, setShowInlineBooks] = React.useState(false);

  React.useEffect(() => {
    fetchBooks()
      .then((data) => {
        setReadBooks(data);
        if (data.length > 0) setReadBook(data[0]);
      })
      .catch(() => {});
  }, []);

  // 책 바뀌면 1장으로 리셋
  React.useEffect(() => { setChapText('1'); setShowInlineBooks(false); }, [readBook]);

  const hot = (x: number, y: number, w: number, h: number, onPress: () => void) => (
    <Pressable onPress={onPress} style={{ position: 'absolute', left: x * S, top: y * S, width: w * S, height: h * S }} />
  );
  const b: Bookmark = bookmarks[sel];

  const submitPrayer = () => {
    if (!newText.trim()) return;
    onAddPrayer(newTag, newText.trim());
    setNewText('');
  };

  const submitReading = () => {
    if (!readBook) return;
    const n = Math.min(Math.max(1, parseInt(chapText) || 1), readBook.chapters);
    onAddPrayer('완독', `${readBook.name} ${n}장을 다 읽었어요`);
    setChapText('1');
    setShowInlineBooks(false);
  };

  const campfireFooter = (
    <View style={styles.inputArea}>
      {/* 태그 선택 */}
      <View style={styles.tagRow}>
        {TAGS.map(t => (
          <Pressable
            key={t}
            style={[styles.tagChip, newTag === t && (t === '완독' ? styles.tagChipComplete : styles.tagChipActive)]}
            onPress={() => setNewTag(t)}
          >
            <Text style={[styles.tagChipTxt, newTag === t && (t === '완독' ? styles.tagChipTxtComplete : styles.tagChipTxtActive)]}>
              {t}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* 완독 피커 */}
      {newTag === '완독' ? (
        <View>
          <View style={styles.inputRow}>
            {/* 책 선택 버튼 */}
            <Pressable style={styles.bookBtn} onPress={() => setShowInlineBooks((v) => !v)}>
              <Text style={styles.bookBtnTxt} numberOfLines={1}>
                {readBook ? readBook.name : '책 선택'} {showInlineBooks ? '▴' : '▾'}
              </Text>
            </Pressable>

            {/* 장 입력 */}
            <TextInput
              style={styles.chapInput}
              value={chapText}
              onChangeText={setChapText}
              keyboardType="number-pad"
              placeholder="장"
              placeholderTextColor={c.meta2}
              maxLength={3}
            />
            <Text style={styles.chapLabel}>장</Text>

            {/* 나누기 */}
            <Pressable
              style={[styles.submitBtn, { backgroundColor: c.good }, !readBook && styles.submitBtnDisabled]}
              onPress={submitReading}
              disabled={!readBook}
            >
              <Text style={styles.submitBtnTxt}>나누기</Text>
            </Pressable>
          </View>

          {/* 인라인 책 목록 */}
          {showInlineBooks && (
            <ScrollView style={styles.inlineBookList} keyboardShouldPersistTaps="handled">
              {readBooks.map((item) => {
                const active = readBook?.id === item.id;
                return (
                  <Pressable
                    key={item.id}
                    style={[styles.bookItem, active && styles.bookItemActive]}
                    onPress={() => setReadBook(item)}
                  >
                    <Text style={[styles.bookItemName, active && styles.bookItemNameActive]}>{item.name}</Text>
                    <Text style={{ fontFamily: fonts.body, fontSize: 12, color: c.meta2 }}>{item.chapters}장</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </View>
      ) : (
        /* 일반 기도 입력 */
        <View style={styles.inputRow}>
          <TextInput
            style={styles.prayerInput}
            placeholder="나눌 기도를 적어요..."
            placeholderTextColor={c.meta2}
            value={newText}
            onChangeText={setNewText}
            multiline
            maxLength={200}
          />
          <Pressable
            style={[styles.submitBtn, !newText.trim() && styles.submitBtnDisabled]}
            onPress={submitPrayer}
          >
            <Text style={styles.submitBtnTxt}>올리기</Text>
          </Pressable>
        </View>
      )}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.sky3 }}>
      <Scene width={W} scale={S} prayed={prayed} />

      {hot(32, 600, 130, 150, () => setSheet('campfire'))}
      {hot(150, 676, 76, 70, onOpenBible)}
      {hot(152, 262, 140, 218, () => setSheet('church'))}
      {/* 열매 핫스팟 — Scene의 Fruit 위치와 일치 */}
      {hot(294, 282, 44, 44, () => { setSel('m1'); setSheet('bookmark'); })}
      {hot(336, 236, 44, 44, () => { setSel('m2'); setSheet('bookmark'); })}
      {hot(308, 330, 44, 44, () => { setSel('m3'); setSheet('bookmark'); })}
      {hot(354, 294, 44, 44, () => { setSel('m4'); setSheet('bookmark'); })}

      {/* header */}
      <View style={styles.header}>
        <View style={styles.chip}>
          <Svg width={34} height={34} viewBox="0 0 36 36">
            <Path d="M10 10 L8 3 L16 7 Z" fill={c.catEar} />
            <Path d="M26 10 L28 3 L20 7 Z" fill={c.catEar} />
            <Circle cx="18" cy="19" r="15" fill={c.catFace} />
            <Circle cx="11.5" cy="20.5" r="2.1" fill={c.catCheek} opacity={0.7} />
            <Circle cx="24.5" cy="20.5" r="2.1" fill={c.catCheek} opacity={0.7} />
            <Path d="M12 18 q2.2 2.4 4.4 0 M19.6 18 q2.2 2.4 4.4 0" stroke={c.ink2} strokeWidth={1.7} fill="none" strokeLinecap="round" />
            <Path d="M18 21.5 l-1.4 1.8 h2.8 Z" fill={c.roof} />
          </Svg>
          <Text style={{ fontFamily: fonts.gaegu, fontSize: 18, color: c.ink2, marginLeft: 9 }}>{commName}</Text>
        </View>
        <Pressable style={styles.bell} onPress={() => { setShowNotifModal(true); onReadNotifs(); }}>
          <Svg width={20} height={20} viewBox="0 0 24 24">
            <G stroke="#7A5230" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <Path d="M13.7 21a2 2 0 0 1-3.4 0" />
            </G>
          </Svg>
          {notifUnread && <View style={styles.dot} />}
        </Pressable>
      </View>

      {/* dock */}
      <View style={styles.dock}>
        <DockBtn label="모닥불" onPress={() => setSheet('campfire')} icon={<Path d="M12 2c1 3-2 4-2 7 0 1 .6 2 1 2 1-1 1-2 1-3 2 2 3 4 3 6a5 5 0 1 1-10 0c0-3 2-5 4-7 1-1 2-2 3-5z" fill={c.fireDeep} />} />
        <DockBtn label="기도나무" onPress={() => { setSel('m1'); setSheet('bookmark'); }} icon={<Path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" stroke="#6E944E" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />} />
        <DockBtn label="교회" onPress={() => setSheet('church')} icon={<G stroke={c.roof} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round"><Path d="M12 2v6M9 5h6M12 8l7 4v9H5v-9z" /><Path d="M9 21v-4a3 3 0 0 1 6 0v4" /></G>} />
        <DockBtn label="성경" onPress={onOpenBible} icon={<G stroke="#7A6BAA" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round"><Path d="M3 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H3z" /><Path d="M21 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z" /></G>} />
      </View>

      {/* CAMPFIRE SHEET */}
      <Sheet visible={sheet === 'campfire'} onClose={() => setSheet(null)} maxHeightPct={0.86} footer={campfireFooter}>
        <Text style={styles.sheetTitle}>오늘 밤의 모닥불</Text>
        <Text style={styles.sheetSub}>공동체가 함께 나눈 기도와 묵상이 모여요</Text>
        {prayers.map((p, i) => (
          <View key={i} style={[styles.prayerCard, p.tag === '완독' && styles.prayerCardComplete]}>
            <View style={styles.prayerHeader}>
              <Text style={[styles.tag, p.tag === '완독' && styles.tagComplete]}>{p.tag}</Text>
              <Text style={styles.prayerWho}>{p.who}</Text>
              <Text style={styles.prayerWhen}>{p.when}</Text>
            </View>
            <Text style={{ fontFamily: fonts.body, fontSize: 15, lineHeight: 24, color: c.ink3 }}>{p.text}</Text>
            <Pressable
              style={[styles.reactBtn, reacted[p.id] && styles.reactBtnActive]}
              onPress={() => onReact(p.id)}
              disabled={reacted[p.id]}
            >
              <Text style={styles.reactEmoji}>🪵</Text>
              {p.reactions > 0 && (
                <Text style={[styles.reactCount, reacted[p.id] && styles.reactCountActive]}>{p.reactions}</Text>
              )}
            </Pressable>
          </View>
        ))}
        <View style={{ height: 8 }} />
      </Sheet>

      {/* NOTIF MODAL */}
      <Modal visible={showNotifModal} transparent animationType="fade" onRequestClose={() => setShowNotifModal(false)}>
        <Pressable style={styles.notifBackdrop} onPress={() => setShowNotifModal(false)}>
          <Pressable style={styles.notifModal} onPress={() => {}}>
            <Text style={styles.sheetTitle}>알림</Text>
            {notifications.length === 0 ? (
              <Text style={{ fontFamily: fonts.body, fontSize: 14, color: c.meta2, textAlign: 'center', paddingVertical: 20 }}>
                아직 알림이 없어요
              </Text>
            ) : (
              notifications.map((n, i) => (
                <View key={i} style={styles.notifRow}>
                  <Text style={styles.notifText}>{n.text}</Text>
                  <Text style={styles.notifTime}>{n.time}</Text>
                </View>
              ))
            )}
            <Pressable style={styles.notifClose} onPress={() => setShowNotifModal(false)}>
              <Text style={{ fontFamily: fonts.gaegu, fontSize: 16, color: c.meta }}>닫기</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* CHURCH SHEET */}
      <Sheet visible={sheet === 'church'} onClose={() => setSheet(null)} maxHeightPct={0.88}>
        <Text style={styles.sheetTitle}>교회 갔어요 인증</Text>
        <Text style={styles.sheetSub}>예배당 가까이에서 GPS로 출석을 남겨요</Text>
        <View style={styles.infoRow}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.gaegu, fontSize: 19, color: c.ink }}>{commChurch}</Text>
            {commChurchAddr ? (
              <Text style={{ fontFamily: fonts.body, fontSize: 12, color: c.meta2, marginTop: 3 }} numberOfLines={1}>
                📍 {commChurchAddr}
              </Text>
            ) : null}
            <Text style={{ fontFamily: fonts.body, fontSize: 13, color: c.meta2, marginTop: 4 }}>주일예배 · 오전 11:00</Text>
          </View>
        </View>
        {checkedIn ? (
          <View style={styles.success}>
            <Text style={{ fontFamily: fonts.gaegu, fontSize: 21, color: c.goodText }}>오늘 교회에 다녀왔어요 ✓</Text>
            <Text style={{ fontFamily: fonts.body, fontSize: 13, color: c.good, marginTop: 4 }}>이번 주 출석 4번째 · 모닥불에 불씨 하나 추가됐어요</Text>
          </View>
        ) : (
          <PrimaryWide label="GPS로 교회 인증하기" onPress={onCheckIn} />
        )}
        {isAdmin && (
          <View style={styles.checkinSection}>
            <Text style={styles.checkinSectionTitle}>
              방장 전용 · 오늘 출석 현황{todayCheckins.length > 0 ? ` · ${todayCheckins.length}명` : ''}
            </Text>
            {todayCheckins.length === 0 ? (
              <Text style={styles.checkinEmpty}>아직 출석 인증을 한 멤버가 없어요</Text>
            ) : (
              todayCheckins.map((item, i) => (
                <View key={i} style={styles.checkinRow}>
                  <Text style={styles.checkinWho}>{item.who}</Text>
                  <Text style={styles.checkinWhen}>{item.when}</Text>
                </View>
              ))
            )}
          </View>
        )}
      </Sheet>

      {/* BOOKMARK SHEET */}
      <Sheet visible={sheet === 'bookmark'} onClose={() => setSheet(null)} maxHeightPct={0.55}>
        <Text style={{ fontFamily: fonts.body, fontSize: 13, color: c.meta2, marginBottom: 10 }}>나무에 열린 기도 열매</Text>
        <View style={styles.bmRow}>
          <View style={[styles.bmTag, { backgroundColor: b.color }]} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.gaegu, fontSize: 21, color: c.ink3 }}>{b.title}</Text>
            <Text style={{ fontFamily: fonts.body, fontSize: 13, color: c.meta2, marginTop: 4 }}>{b.who} 님이 올렸어요</Text>
          </View>
        </View>
        <Text style={{ textAlign: 'center', fontFamily: fonts.body, fontSize: 14, color: c.meta, marginVertical: 14 }}>
          지금 <Text style={{ fontFamily: fonts.gaegu, color: c.accentText, fontSize: 18 }}>{counts[sel]}</Text>명이 함께 기도하고 있어요
        </Text>
        {prayed[sel] ? (
          <View style={[styles.primaryWide, { backgroundColor: c.warmWash }]}>
            <Text style={{ fontFamily: fonts.gaegu, fontSize: 19, color: c.accentText }}>함께 기도하고 있어요 ♥</Text>
          </View>
        ) : (
          <PrimaryWide label="같이 기도하기" onPress={() => onPray(sel)} />
        )}
      </Sheet>

      {/* 알림 토스트 배너 */}
      {toastMsg ? (
        <Animated.View style={[styles.toast, { opacity: toastOpacity, transform: [{ translateY: toastY }] }]}>
          <Text style={styles.toastIcon}>🔔</Text>
          <Text style={styles.toastText}>{toastMsg}</Text>
        </Animated.View>
      ) : null}

    </View>
  );
}

function DockBtn({ label, icon, onPress }: { label: string; icon: React.ReactNode; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ flex: 1, alignItems: 'center', gap: 4, paddingVertical: 6 }}>
      <Svg width={25} height={25} viewBox="0 0 24 24">{icon}</Svg>
      <Text style={{ fontFamily: fonts.gaegu, fontSize: 13, color: c.ink2 }}>{label}</Text>
    </Pressable>
  );
}
function PrimaryWide({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.primaryWide} onPress={onPress}>
      <Text style={{ fontFamily: fonts.gaegu, fontSize: 19, color: c.onFire }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { position: 'absolute', top: 52, left: 18, right: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chip: { flexDirection: 'row', alignItems: 'center', backgroundColor: c.chipBg, borderRadius: 999, paddingVertical: 5, paddingLeft: 6, paddingRight: 16, ...shadowSoft },
  bell: { width: 42, height: 42, borderRadius: 21, backgroundColor: c.chipBg, alignItems: 'center', justifyContent: 'center', ...shadowSoft },
  dot: { position: 'absolute', top: 1, right: 1, width: 10, height: 10, borderRadius: 5, backgroundColor: c.fireDeep, borderWidth: 2, borderColor: '#FFFDF7' },
  dock: { position: 'absolute', bottom: 18, left: 14, right: 14, height: 76, backgroundColor: c.dockBg, borderRadius: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 8, ...shadowDock },
  sheetTitle: { fontFamily: fonts.gaegu, fontSize: 26, color: c.ink },
  sheetSub: { fontFamily: fonts.body, fontSize: 14, color: c.meta, marginTop: 6, marginBottom: 16 },
  prayerCard: { backgroundColor: c.paperCard, borderWidth: 2, borderColor: c.cardBorder, borderRadius: 16, padding: 14, marginBottom: 12 },
  prayerCardComplete: { borderColor: c.good, backgroundColor: c.goodWash },
  reactBtn: { alignSelf: 'flex-end', flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 2, borderColor: c.cardBorder, backgroundColor: c.paperScreen },
  reactBtnActive: { borderColor: c.fireDeep, backgroundColor: c.warmWash },
  reactEmoji: { fontSize: 14 },
  reactCount: { fontFamily: fonts.gaegu, fontSize: 13, color: c.meta },
  reactCountActive: { color: c.accentText },
  prayerHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  tag: { fontFamily: fonts.gaegu, fontSize: 13, color: c.accentText, backgroundColor: c.warmWash, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 1, overflow: 'hidden' },
  tagComplete: { color: c.goodText, backgroundColor: '#D4EDCC' },
  prayerWho: { fontFamily: fonts.gaegu, fontSize: 14, color: c.ink2 },
  prayerWhen: { fontFamily: fonts.body, fontSize: 12, color: c.meta2, marginLeft: 'auto' },
  infoRow: { backgroundColor: c.paperCard, borderWidth: 2, borderColor: c.cardBorder, borderRadius: 16, padding: 16, marginVertical: 16 },
  success: { alignItems: 'center', padding: 18, backgroundColor: c.goodWash, borderWidth: 2, borderColor: c.good, borderRadius: 16 },
  bmRow: { flexDirection: 'row', gap: 14, alignItems: 'flex-start', backgroundColor: c.paperCard, borderWidth: 2, borderColor: c.cardBorder, borderRadius: 18, padding: 18 },
  bmTag: { width: 34, height: 46, borderWidth: 2, borderColor: c.ink, borderRadius: 4 },
  primaryWide: { marginTop: 6, paddingVertical: 15, alignItems: 'center', backgroundColor: c.fire, borderWidth: 2, borderColor: c.ink, borderRadius: 16, ...shadowSticker },
  // 기도 입력
  inputArea: { borderTopWidth: 2, borderTopColor: c.cardBorder, paddingTop: 14, paddingBottom: 4 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  tagChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 2, borderColor: c.cardBorder, backgroundColor: c.paperCard },
  tagChipActive: { borderColor: c.fire, backgroundColor: c.warmWash },
  tagChipComplete: { borderColor: c.good, backgroundColor: '#D4EDCC' },
  tagChipTxt: { fontFamily: fonts.gaegu, fontSize: 14, color: c.meta },
  tagChipTxtActive: { color: c.accentText },
  tagChipTxtComplete: { color: c.goodText },
  inputRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  prayerInput: { flex: 1, backgroundColor: c.paperCard, borderWidth: 2, borderColor: c.ink, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, fontFamily: fonts.body, fontSize: 15, color: c.ink3, minHeight: 48, maxHeight: 100 },
  submitBtn: { paddingHorizontal: 18, paddingVertical: 12, backgroundColor: c.fire, borderWidth: 2, borderColor: c.ink, borderRadius: 14, ...shadowSticker },
  submitBtnDisabled: { backgroundColor: c.warmWash, borderColor: c.cardBorder },
  submitBtnTxt: { fontFamily: fonts.gaegu, fontSize: 16, color: c.onFire },
  // 완독 피커
  bookBtn: { flex: 1, backgroundColor: c.paperCard, borderWidth: 2, borderColor: c.ink, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 13 },
  bookBtnTxt: { fontFamily: fonts.gaegu, fontSize: 15, color: c.ink },
  chapInput: { width: 52, backgroundColor: c.paperCard, borderWidth: 2, borderColor: c.ink, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 12, fontFamily: fonts.gaegu, fontSize: 16, color: c.ink, textAlign: 'center' },
  chapLabel: { fontFamily: fonts.gaegu, fontSize: 15, color: c.ink },
  inlineBookList: { maxHeight: 220, marginTop: 8, borderWidth: 2, borderColor: c.ink, borderRadius: 14, backgroundColor: c.paperCard },
  bookItem: { paddingVertical: 11, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: c.cardBorder },
  bookItemActive: { backgroundColor: c.goodWash },
  bookItemName: { fontFamily: fonts.gaegu, fontSize: 16, color: c.ink },
  bookItemNameActive: { color: c.goodText },
  // 방장 출석 현황
  checkinSection: { marginTop: 20, borderTopWidth: 1.5, borderTopColor: c.cardBorder, paddingTop: 16 },
  checkinSectionTitle: { fontFamily: fonts.gaegu, fontSize: 15, color: c.meta, marginBottom: 10 },
  checkinRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: c.cardBorder },
  checkinWho: { fontFamily: fonts.gaegu, fontSize: 17, color: c.ink },
  checkinWhen: { fontFamily: fonts.body, fontSize: 13, color: c.meta2 },
  checkinEmpty: { fontFamily: fonts.body, fontSize: 14, color: c.meta2, textAlign: 'center', paddingVertical: 12 },
  // 알림 모달
  notifBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  notifModal: { width: '100%', backgroundColor: c.paperCard, borderRadius: 24, padding: 24, borderWidth: 2, borderColor: c.ink, ...shadowSticker },
  notifRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: c.cardBorder, gap: 10 },
  notifText: { fontFamily: fonts.body, fontSize: 14, color: c.ink3, flex: 1, lineHeight: 20 },
  notifTime: { fontFamily: fonts.body, fontSize: 12, color: c.meta2 },
  notifClose: { marginTop: 16, alignItems: 'center', paddingVertical: 10 },
  // 알림 토스트 배너
  toast: { position: 'absolute', top: 52, left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FFF7E9', borderRadius: 18, paddingVertical: 13, paddingHorizontal: 16, borderWidth: 2, borderColor: c.ink, zIndex: 999, ...shadowSticker },
  toastIcon: { fontSize: 18 },
  toastText: { fontFamily: fonts.body, fontSize: 14, color: c.ink3, flex: 1, lineHeight: 20 },
});
