# 모닥불 (Modakbul) — React Native (Expo)

공동체 기도 앱. "고양이와 스프"풍 아늑한 일러스트 홈 화면에서 모닥불·교회·기도 나무·성경책을 직접 눌러 사용합니다. 이 폴더는 디자인 프로토타입을 **Expo + TypeScript + react-native-svg** 로 옮긴 실행 가능한 스타터입니다.

## 실행 방법

```bash
cd modakbul-rn
npm install        # 또는 yarn
npx expo start     # QR 코드 → Expo Go 앱 / i(iOS) / a(Android) / w(web)
```

Node 18+ 와 Expo Go(휴대폰) 또는 시뮬레이터가 필요합니다.

## 화면 플로우
`login → community(만들기 / 참여 / 혼자 시작) → create → invite → home → bible`

- **로그인**: 시작하기 / 초대 코드
- **공동체**: 만들기 · 참여 · 혼자 시작
- **만들기 → 초대**: 이름·교회 입력 후 초대 코드 생성
- **홈**: 풍경 일러스트(SVG). 모닥불/교회/책갈피 탭 → 바텀시트, 성경 탭 → 성경 리더. 상단 헤더(고양이 칩 + 알림), 하단 독(모닥불·기도나무·교회·성경)
- **성경**: 장 단위 읽기 + 이전/다음 장

## 구조
```
modakbul-rn/
├─ App.tsx                  화면 상태 머신 + 폰트 로드 + 공유 상태
├─ app.json, package.json, babel.config.js, tsconfig.json
└─ src/
   ├─ theme.ts              색상·폰트·그림자 토큰
   ├─ data.ts               기도제목/책갈피/성경 더미 데이터
   ├─ components/
   │  ├─ Scene.tsx          홈 풍경 (react-native-svg, viewBox 390×844)
   │  └─ Sheet.tsx          슬라이드업 바텀시트 (Modal 기반, 무의존)
   └─ screens/
      ├─ Onboarding.tsx     로그인/공동체/만들기/참여/초대
      ├─ Home.tsx           풍경 + 핫스팟 + 헤더 + 독 + 시트들
      └─ Bible.tsx          성경 리더
```

## 디자인과 다른 점 / 구현 메모
- **크레파스 외곽선 필터**: 웹 버전은 SVG `feTurbulence`+`feDisplacementMap` 로 손그림 흔들림을 줬지만 `react-native-svg` 가 이 필터를 지원하지 않아 **생략**했습니다(외곽선이 약간 매끈). 동일 질감이 필요하면 풍경을 PNG/정적 SVG 에셋으로 미리 렌더해 교체하세요.
- **애니메이션**: 웹의 불꽃 flick·글로우 pulse·별 twinkle·책갈피 sway·시트 진입은 정적 또는 기본 Modal 슬라이드로 단순화했습니다. 살리려면 `react-native-reanimated` 의 `withRepeat(withTiming(...))` 로 추가하세요(불꽃/글로우/책갈피).
- **바텀시트**: 의존성 없이 `Modal animationType="slide"` 로 구현. 드래그 닫기·스냅포인트가 필요하면 `@gorhom/bottom-sheet` 로 교체 권장.
- **스케일링**: 홈은 디자인 캔버스 폭 390 기준 좌표를 `S = screenWidth/390` 으로 스케일해 핫스팟 위치를 맞춥니다. 태블릿/큰 화면에서는 핫스팟·풍경 비율을 재확인하세요.
- **GPS 인증**: `onCheckIn` 은 현재 상태만 바꿉니다. 실제 구현은 `expo-location` 으로 좌표를 받아 등록 교회 위치와 거리 비교 후 인증하세요.
- **초대/공유**: "링크 복사"·"카카오로 초대" 버튼은 자리만 있습니다. `expo-clipboard`, `Share` API, 카카오 SDK 로 연결하세요.
- **백엔드**: 기도제목·묵상·멤버·출석·성경 본문은 `src/data.ts` 더미입니다. API 로 교체하세요.
- **성경 본문 저작권**: 현재 텍스트는 개역개정(대한성서공회 저작권) **플레이스홀더** 입니다. 배포 전 사용할 번역본의 라이선스를 확인하고 공개 라이선스/허락받은 데이터로 교체하세요.

## 다음 작업 제안
- 익명 기도/묵상 **작성 화면**, 기도제목 **등록 화면**
- 성경 **책·장 선택 목록**(현재 이전/다음만)
- 실시간 "함께 기도" 카운트, 멤버 출석 현황
- reanimated 로 모닥불/글로우/책갈피 살아있는 애니메이션 복원

> 이 스타터는 디자인 환경에서 생성되어 **실행/테스트는 거치지 않았습니다.** `npm install` 후 사소한 버전/타입 조정이 필요할 수 있어요. Claude Code 등으로 실행·검증하며 마무리하는 것을 권장합니다.
