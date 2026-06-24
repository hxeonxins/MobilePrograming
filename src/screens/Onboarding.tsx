import React from 'react';
import {
  View, Text, Pressable, TextInput, StyleSheet, ScrollView, ActivityIndicator, Animated, Easing,
} from 'react-native';
import Svg, { Path, Circle, G } from 'react-native-svg';
import { colors as c, fonts, shadowSticker } from '../theme';

type Screen = 'login' | 'name' | 'community' | 'create' | 'join' | 'invite';

type KakaoPlace = {
  place_name: string;
  road_address_name: string;
  address_name: string;
  x: string;
  y: string;
};

export default function Onboarding({
  screen,
  setScreen,
  commName,
  inviteCode,
  onCreate,
  onSolo,
  onEnterHome,
  userName,
  onNameChange,
}: {
  screen: Screen;
  setScreen: (s: Screen) => void;
  commName: string;
  inviteCode: string;
  onCreate: (name: string, church: string, addr: string, lat: number, lng: number) => void;
  onSolo: () => void;
  onEnterHome: () => void;
  userName: string;
  onNameChange: (n: string) => void;
}) {
  const [name, setName] = React.useState('');
  const [church, setChurch] = React.useState('');
  const [churchAddr, setChurchAddr] = React.useState('');
  const [churchLat, setChurchLat] = React.useState(0);
  const [churchLng, setChurchLng] = React.useState(0);
  const [searchResults, setSearchResults] = React.useState<KakaoPlace[]>([]);
  const [searching, setSearching] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // 로그인 화면 애니메이션
  const titleOpacity = React.useRef(new Animated.Value(0)).current;
  const btnOpacity  = React.useRef(new Animated.Value(0)).current;
  const btnY        = React.useRef(new Animated.Value(20)).current;

  React.useEffect(() => {
    if (screen !== 'login') return;

    titleOpacity.setValue(0);
    btnOpacity.setValue(0);
    btnY.setValue(20);

    Animated.sequence([
      Animated.timing(titleOpacity, { toValue: 1, duration: 600, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(btnOpacity, { toValue: 1, duration: 380, useNativeDriver: true }),
        Animated.timing(btnY,       { toValue: 0, duration: 380, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]),
    ]).start();
  }, [screen]);

  const onChurchChange = (text: string) => {
    setChurch(text);
    setChurchAddr('');
    setChurchLat(0);
    setChurchLng(0);
    if (timerRef.current) clearTimeout(timerRef.current);
    if (text.trim().length < 2) { setSearchResults([]); return; }
    timerRef.current = setTimeout(() => searchPlaces(text), 500);
  };

  const searchPlaces = async (query: string) => {
    const key = process.env.EXPO_PUBLIC_KAKAO_REST_KEY;
    if (!key) return;
    setSearching(true);
    try {
      const url = `https://dapi.kakao.com/v2/local/search/keyword.json?query=${encodeURIComponent(query)}&size=5`;
      const res = await fetch(url, { headers: { Authorization: `KakaoAK ${key}` } });
      const json = await res.json();
      setSearchResults(json.documents ?? []);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const selectPlace = (place: KakaoPlace) => {
    setChurch(place.place_name);
    setChurchAddr(place.road_address_name || place.address_name);
    setChurchLat(parseFloat(place.y));
    setChurchLng(parseFloat(place.x));
    setSearchResults([]);
  };

  if (screen === 'login') {
    return (
      <View style={[styles.full, { backgroundColor: c.loginBg }]}>
        {/* 타이틀 */}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 }}>
          <Animated.View style={{ opacity: titleOpacity, alignItems: 'center' }}>
            <Text style={{ fontFamily: fonts.gaegu, fontSize: 64, color: '#FFF7E9' }}>모닥불</Text>
            <Text style={{ marginTop: 8, fontFamily: fonts.body, fontSize: 16, color: 'rgba(255,247,233,0.6)' }}>
              함께 모여 기도하는 우리 공동체
            </Text>
          </Animated.View>
        </View>

        {/* 버튼 */}
        <Animated.View style={{ paddingHorizontal: 28, paddingBottom: 56, gap: 12, opacity: btnOpacity, transform: [{ translateY: btnY }] }}>
          <Primary label="시작하기" onPress={() => setScreen('name')} />
          <Pressable style={styles.secondaryDark} onPress={() => setScreen('join')}>
            <Text style={styles.secondaryDarkTxt}>초대 코드가 있어요</Text>
          </Pressable>
        </Animated.View>
      </View>
    );
  }

  if (screen === 'name') {
    return (
      <View style={[styles.full, { backgroundColor: c.loginBg, paddingHorizontal: 28 }]}>
        <View style={{ flex: 1, justifyContent: 'center', gap: 16 }}>
          <Text style={{ fontFamily: fonts.gaegu, fontSize: 28, color: '#FFF7E9', marginBottom: 4 }}>이름을 입력해주세요.</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 15, color: 'rgba(255,247,233,0.6)', marginBottom: 8 }}>
            모닥불에서 멤버들에게 보일 이름이에요
          </Text>
          <TextInput
            style={styles.nameInput}
            value={userName}
            onChangeText={onNameChange}
            placeholder="예) 김지민"
            placeholderTextColor="rgba(255,247,233,0.35)"
            returnKeyType="next"
            autoFocus
          />
          <Primary label="다음" onPress={() => setScreen('community')} disabled={!userName.trim()} />
        </View>
      </View>
    );
  }

  if (screen === 'community') {
    return (
      <ScrollView style={styles.paper} contentContainerStyle={styles.pad}>
        <Back onPress={() => setScreen('login')} />
        <Text style={styles.h1}>공동체와 함께해요</Text>
        <Text style={styles.sub}>새로 만들거나, 초대받은 모임에 들어가요</Text>
        <ChoiceCard title="공동체 만들기" desc="우리 모임을 새로 시작해요" tint="#FFE0C2" onPress={() => setScreen('create')} icon="plus" />
        <ChoiceCard title="공동체 참여하기" desc="초대 코드로 모임에 들어가요" tint="#D7E8C8" onPress={() => setScreen('join')} icon="users" />
        <Pressable onPress={onSolo} style={{ marginTop: 24, alignSelf: 'center' }}>
          <Text style={{ fontFamily: fonts.body, fontSize: 15, color: c.meta, textDecorationLine: 'underline' }}>
            공동체 없이 혼자 시작하기
          </Text>
        </Pressable>
      </ScrollView>
    );
  }

  if (screen === 'create') {
    return (
      <View style={[styles.paper, { flex: 1 }]}>
        <ScrollView
          contentContainerStyle={[styles.pad, { paddingBottom: 100 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Back onPress={() => setScreen('community')} />
          <Text style={styles.h1}>공동체 만들기</Text>
          <Text style={styles.sub}>모임 이름과 우리 교회를 알려주세요</Text>

          <Text style={styles.label}>공동체 이름</Text>
          <TextInput
            style={styles.input}
            placeholder="예) 햇빛교회 청년부"
            placeholderTextColor={c.meta2}
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>우리 교회</Text>
          <TextInput
            style={[styles.input, { marginBottom: 0 }]}
            placeholder="교회 이름으로 검색하세요"
            placeholderTextColor={c.meta2}
            value={church}
            onChangeText={onChurchChange}
            returnKeyType="search"
          />

          {searching && (
            <View style={{ paddingVertical: 12, alignItems: 'center' }}>
              <ActivityIndicator size="small" color={c.fire} />
            </View>
          )}

          {!searching && searchResults.length > 0 && (
            <View style={styles.resultList}>
              {searchResults.map((place, i) => (
                <Pressable
                  key={i}
                  style={[styles.resultItem, i < searchResults.length - 1 && styles.resultDivider]}
                  onPress={() => selectPlace(place)}
                >
                  <Text style={styles.placeName}>{place.place_name}</Text>
                  <Text style={styles.placeAddr} numberOfLines={1}>
                    {place.road_address_name || place.address_name}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

          {churchAddr ? (
            <View style={styles.selectedAddr}>
              <Svg width={14} height={14} viewBox="0 0 24 24">
                <Path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill={c.fire} />
                <Circle cx="12" cy="9" r="2.5" fill="#fff" />
              </Svg>
              <Text style={styles.addrText} numberOfLines={1}>{churchAddr}</Text>
            </View>
          ) : (
            <Text style={{ fontFamily: fonts.body, fontSize: 12, color: c.meta2, marginTop: 8 }}>
              교회 위치는 GPS 인증에 쓰여요
            </Text>
          )}
        </ScrollView>

        <View style={{ position: 'absolute', bottom: 28, left: 26, right: 26 }}>
          <Primary label="만들기" onPress={() => onCreate(name, church, churchAddr, churchLat, churchLng)} />
        </View>
      </View>
    );
  }

  if (screen === 'join') {
    return (
      <View style={[styles.paper, styles.pad]}>
        <Back onPress={() => setScreen('community')} />
        <Text style={styles.h1}>공동체 참여하기</Text>
        <Text style={styles.sub}>친구에게 받은 초대 코드를 입력하세요</Text>
        <TextInput
          style={[styles.input, { textAlign: 'center', letterSpacing: 3, fontFamily: fonts.gaegu, fontSize: 24, borderStyle: 'dashed' }]}
          placeholder="초대 코드"
          placeholderTextColor={c.meta2}
          autoCapitalize="characters"
        />
        <View style={{ marginTop: 'auto' }}>
          <Primary label="참여하기" onPress={onEnterHome} />
        </View>
      </View>
    );
  }

  // invite
  return (
    <View style={[styles.paper, styles.pad]}>
      <Text style={styles.h1}>친구를 초대해요</Text>
      <Text style={styles.sub}>
        <Text style={{ color: c.accentText, fontFamily: fonts.gaegu }}>{commName}</Text> 모임이 만들어졌어요
      </Text>
      <View style={styles.codeCard}>
        <Text style={{ fontFamily: fonts.body, fontSize: 13, color: c.meta2, marginBottom: 10 }}>초대 코드</Text>
        <Text style={{ fontFamily: fonts.gaegu, fontSize: 38, letterSpacing: 4, color: c.ink }}>{inviteCode}</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
          <Pressable style={[styles.smallBtn, { backgroundColor: c.warmWash }]}><Text style={styles.smallBtnTxt}>링크 복사</Text></Pressable>
          <Pressable style={[styles.smallBtn, { backgroundColor: '#FCE070' }]}><Text style={styles.smallBtnTxt}>카카오로 초대</Text></Pressable>
        </View>
      </View>
      <View style={{ marginTop: 'auto' }}>
        <Primary label="모닥불로 들어가기" onPress={onEnterHome} />
      </View>
    </View>
  );
}

function Primary({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable style={[styles.primary, disabled && { opacity: 0.4 }]} onPress={onPress} disabled={disabled}>
      <Text style={styles.primaryTxt}>{label}</Text>
    </Pressable>
  );
}
function Back({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 18 }}>
      <Svg width={18} height={18} viewBox="0 0 24 24"><Path d="M15 6l-6 6 6 6" stroke={c.meta} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
      <Text style={{ fontFamily: fonts.body, fontSize: 14, color: c.meta }}>뒤로</Text>
    </Pressable>
  );
}
function ChoiceCard({ title, desc, tint, onPress, icon }: any) {
  return (
    <Pressable style={styles.choice} onPress={onPress}>
      <View style={[styles.choiceIcon, { backgroundColor: tint }]}>
        <Svg width={26} height={26} viewBox="0 0 24 24">
          {icon === 'plus' ? (
            <Path d="M12 5v14M5 12h14" stroke="#C24E1E" strokeWidth={2.2} strokeLinecap="round" />
          ) : (
            <G stroke="#4E6B32" strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <Path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <Circle cx="9" cy="7" r="4" />
            </G>
          )}
        </Svg>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: fonts.gaegu, fontSize: 21, color: c.ink }}>{title}</Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 13, color: c.meta2, marginTop: 2 }}>{desc}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1 },
  paper: { flex: 1, backgroundColor: c.paperScreen },
  pad: { paddingHorizontal: 26, paddingTop: 64, paddingBottom: 28, flexGrow: 1 },
  h1: { fontFamily: fonts.gaegu, fontSize: 32, color: c.ink, marginBottom: 6 },
  sub: { fontFamily: fonts.body, fontSize: 15, color: c.meta, marginBottom: 28 },
  label: { fontFamily: fonts.gaegu, fontSize: 16, color: c.ink },
  input: { marginTop: 8, marginBottom: 20, paddingVertical: 14, paddingHorizontal: 16, fontFamily: fonts.body, fontSize: 16, color: c.ink3, backgroundColor: c.paperCard, borderWidth: 2, borderColor: c.ink, borderRadius: 14 },
  primary: { paddingVertical: 16, alignItems: 'center', backgroundColor: c.fire, borderWidth: 2, borderColor: c.ink, borderRadius: 18, ...shadowSticker },
  primaryTxt: { fontFamily: fonts.gaegu, fontSize: 20, color: c.onFire },
  secondary: { paddingVertical: 14, alignItems: 'center', backgroundColor: 'rgba(251,239,217,0.85)', borderWidth: 2, borderColor: c.ink, borderRadius: 18, ...shadowSticker },
  secondaryTxt: { fontFamily: fonts.body, fontSize: 15, color: c.ink },
  secondaryDark: { paddingVertical: 14, alignItems: 'center', backgroundColor: 'rgba(255,247,233,0.08)', borderWidth: 2, borderColor: 'rgba(255,247,233,0.3)', borderRadius: 18 },
  secondaryDarkTxt: { fontFamily: fonts.body, fontSize: 15, color: 'rgba(255,247,233,0.7)' },
  nameInput: { paddingVertical: 14, paddingHorizontal: 16, fontFamily: fonts.body, fontSize: 17, color: '#FFF7E9', backgroundColor: 'rgba(255,247,233,0.10)', borderWidth: 1.5, borderColor: 'rgba(255,247,233,0.25)', borderRadius: 14, textAlign: 'center' },
  choice: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 22, backgroundColor: c.paperCard, borderWidth: 2, borderColor: c.ink, borderRadius: 20, marginBottom: 16, ...shadowSticker },
  choiceIcon: { width: 52, height: 52, borderRadius: 26, borderWidth: 2, borderColor: c.ink, alignItems: 'center', justifyContent: 'center' },
  codeCard: { backgroundColor: c.paperCard, borderWidth: 2, borderColor: c.ink, borderRadius: 20, padding: 26, alignItems: 'center', ...shadowSticker },
  smallBtn: { flex: 1, paddingVertical: 13, alignItems: 'center', borderWidth: 2, borderColor: c.ink, borderRadius: 14 },
  smallBtnTxt: { fontFamily: fonts.gaegu, fontSize: 16, color: c.ink },
  resultList: { backgroundColor: c.paperCard, borderWidth: 2, borderColor: c.ink, borderRadius: 14, marginTop: 4, overflow: 'hidden' },
  resultItem: { paddingVertical: 12, paddingHorizontal: 14 },
  resultDivider: { borderBottomWidth: 1, borderBottomColor: c.cardBorder },
  placeName: { fontFamily: fonts.gaegu, fontSize: 16, color: c.ink },
  placeAddr: { fontFamily: fonts.body, fontSize: 12, color: c.meta2, marginTop: 2 },
  selectedAddr: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, paddingHorizontal: 4 },
  addrText: { fontFamily: fonts.body, fontSize: 12, color: c.meta, flex: 1 },
});
