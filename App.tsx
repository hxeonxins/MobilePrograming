import React from 'react';
import { View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Gaegu_400Regular, Gaegu_700Bold } from '@expo-google-fonts/gaegu';
import { GowunDodum_400Regular } from '@expo-google-fonts/gowun-dodum';
import Onboarding from './src/screens/Onboarding';
import Home from './src/screens/Home';
import Bible from './src/screens/Bible';
import { initialCounts, initialPrayers, Prayer } from './src/data';
import { supabase, timeAgo } from './src/lib/supabase';

type Screen = 'login' | 'name' | 'community' | 'create' | 'join' | 'invite' | 'home' | 'bible';

export default function App() {
  const [fontsLoaded] = useFonts({ Gaegu_400Regular, Gaegu_700Bold, GowunDodum_400Regular });

  const [screen, setScreen] = React.useState<Screen>('login');
  const [commName, setCommName] = React.useState('소마고 기도 모임');
  const [commChurch, setCommChurch] = React.useState('소마고교회');
  const [commChurchAddr, setCommChurchAddr] = React.useState('');
  const [commChurchLat, setCommChurchLat] = React.useState(0);
  const [commChurchLng, setCommChurchLng] = React.useState(0);
  const [inviteCode, setInviteCode] = React.useState('SOMAGO-7K2');
  const [prayers, setPrayers] = React.useState<Prayer[]>(initialPrayers);
  const [counts, setCounts] = React.useState<Record<string, number>>(initialCounts);
  const [prayed, setPrayed] = React.useState<Record<string, boolean>>({});
  const [reacted, setReacted] = React.useState<Record<string, boolean>>({});
  const [checkedIn, setCheckedIn] = React.useState(false);
  const [userName, setUserName] = React.useState('');
  const [isAdmin, setIsAdmin] = React.useState(false);
  const [todayCheckins, setTodayCheckins] = React.useState<{ who: string; when: string }[]>([]);
  const [notifications, setNotifications] = React.useState<{ text: string; time: string }[]>([]);
  const [notifUnread, setNotifUnread] = React.useState(false);

  const formatCheckinTime = (iso: string) => {
    const d = new Date(iso);
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  // Supabase: 기도 목록 불러오기 + 실시간 구독
  React.useEffect(() => {
    supabase
      .from('prayers')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(30)
      .then(({ data }) => {
        if (data && data.length > 0) {
          setPrayers(data.map(p => ({ id: p.id, tag: p.tag, text: p.text, who: p.who, when: timeAgo(p.created_at), reactions: p.reactions ?? 0 })));
        }
      });

    const channel = supabase
      .channel('prayers-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'prayers' }, ({ new: p }) => {
        setPrayers(prev => [{ id: p.id, tag: p.tag, text: p.text, who: p.who, when: '방금 전', reactions: 0 }, ...prev]);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'prayers' }, ({ new: p }) => {
        setPrayers(prev => prev.map(pr => pr.id === p.id ? { ...pr, reactions: p.reactions ?? pr.reactions } : pr));
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  // 방장 전용: 오늘 출석 목록 초기 로드
  React.useEffect(() => {
    if (!isAdmin) return;
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    supabase
      .from('checkins')
      .select('*')
      .gte('checked_at', todayStart.toISOString())
      .order('checked_at', { ascending: true })
      .then(({ data }) => {
        if (data) setTodayCheckins(data.map(r => ({ who: r.who, when: formatCheckinTime(r.checked_at) })));
      });
  }, [isAdmin]);

  // 전체: 실시간 출석 인증 알림
  React.useEffect(() => {
    const ch = supabase
      .channel('checkins-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'checkins' }, ({ new: r }) => {
        const time = formatCheckinTime(r.checked_at);
        setNotifications(prev => [{ text: `${r.who}님이 교회 출석 인증을 완료했어요`, time }, ...prev]);
        setNotifUnread(true);
        setTodayCheckins(prev => [...prev, { who: r.who, when: time }]);
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: '#EBA274' }} />;

  const onCreate = (name: string, church: string, addr: string, lat: number, lng: number) => {
    setCommName(name.trim() || '우리 공동체');
    setCommChurch(church.trim() || '우리 교회');
    setCommChurchAddr(addr);
    setCommChurchLat(lat);
    setCommChurchLng(lng);
    const rand = Math.random().toString(36).slice(2, 5).toUpperCase();
    setInviteCode('MODAK-' + rand);
    setIsAdmin(true);
    setScreen('invite');
  };
  const onSolo = () => { setCommName('나의 모닥불'); setCommChurch('내 교회'); setIsAdmin(false); setScreen('home'); };
  const onAddPrayer = async (tag: string, text: string) => {
    // 낙관적 업데이트 (실시간 이벤트가 중복 추가하지 않도록 DB insert만)
    await supabase.from('prayers').insert({ tag, text, who: userName.trim() || '나' });
  };
  const onCheckIn = async () => {
    setCheckedIn(true);
    await supabase.from('checkins').insert({ who: userName.trim() || '나' });
  };

  const onPray = (id: string) => {
    if (prayed[id]) return;
    setCounts((c) => ({ ...c, [id]: c[id] + 1 }));
    setPrayed((p) => ({ ...p, [id]: true }));
  };
  const onReact = async (id: string) => {
    if (reacted[id]) return;
    const prayer = prayers.find(p => p.id === id);
    if (!prayer) return;
    setReacted(r => ({ ...r, [id]: true }));
    setPrayers(ps => ps.map(p => p.id === id ? { ...p, reactions: p.reactions + 1 } : p));
    await supabase.from('prayers').update({ reactions: prayer.reactions + 1 }).eq('id', id);
  };

  return (
    <View style={styles.app}>
      <StatusBar style="dark" />
      <View style={styles.phone}>
        {screen === 'home' ? (
          <Home
            commName={commName}
            commChurch={commChurch}
            commChurchAddr={commChurchAddr}
            commChurchLat={commChurchLat}
            commChurchLng={commChurchLng}
            prayers={prayers}
            onAddPrayer={onAddPrayer}
            counts={counts}
            prayed={prayed}
            onPray={onPray}
            reacted={reacted}
            onReact={onReact}
            checkedIn={checkedIn}
            onCheckIn={onCheckIn}
            isAdmin={isAdmin}
            todayCheckins={todayCheckins}
            notifications={notifications}
            notifUnread={notifUnread}
            onReadNotifs={() => setNotifUnread(false)}
            onOpenBible={() => setScreen('bible')}
          />
        ) : screen === 'bible' ? (
          <Bible onClose={() => setScreen('home')} />
        ) : (
          <Onboarding
            screen={screen}
            setScreen={setScreen as any}
            commName={commName}
            inviteCode={inviteCode}
            onCreate={onCreate}
            onSolo={onSolo}
            onEnterHome={() => setScreen('home')}
            userName={userName}
            onNameChange={setUserName}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: '#000' },
  phone: { flex: 1 },
});
