// Design tokens — ported from the 모닥불 HTML design system.
export const colors = {
  ink: '#4A3526',
  ink2: '#5A3D28',
  ink3: '#3F2E20',
  bibleText: '#3A2E1E',

  paperScreen: '#FBEFD9',
  paperSheet: '#FFF7E9',
  paperCard: '#FFFCF4',
  cardBorder: '#E8D6B4',
  grabber: '#E2CFAd',
  biblePage: '#F7EFDD',
  bibleHeader: '#F1E6CC',
  bibleRule: '#E7D9B8',

  meta: '#7A5F46',
  meta2: '#A98F72',
  meta3: '#A8896A',

  fire: '#EB6A35',
  fireDeep: '#EB5A2A',
  fireMid: '#FF8A3D',
  fireLight: '#FFC15E',
  glow: '#FFB35E',
  accentText: '#C24E1E',
  warmWash: '#FFE7CC',

  loginBg: '#1A1F3C',

  // sky gradient stops
  sky0: '#2A3A8A',
  sky1: '#7068B4',
  sky2: '#D49070',
  sky3: '#F2C48A',

  hillA: '#A7BE76',
  hillB: '#8AA258',
  hillC: '#7B9550',
  grass: '#6E8A47',
  leafA: '#8FA85F',
  leafB: '#9DB56C',
  leafC: '#83A055',
  leafD: '#7C9850',
  trunk: '#A9794F',
  trunkDark: '#8A5F3C',

  catFace: '#F4C49A',
  catEar: '#F2BD8C',
  catBody: '#E8B27A',
  catEarInner: '#D99A5E',
  catCheek: '#F09A8C',

  good: '#6E8A4A',
  goodWash: '#EAF3E2',
  goodText: '#4E6B32',
  roof: '#C8694A',
  roof2: '#BE5E40',
  wall: '#F1E1BD',
  wall2: '#EFDCB4',
  window: '#FFD37A',
  door: '#6A4427',

  moon: '#FBEBC6',
  star: '#FCEFD0',

  chipBg: 'rgba(255,253,247,0.94)',
  dockBg: 'rgba(255,253,247,0.96)',
  backdrop: 'rgba(46,33,22,0.4)',
  onFire: '#FFF7E9',

  // bookmark tag colors
  bm1: '#F2A65A',
  bm2: '#E88B7D',
  bm3: '#8FB3C9',
  bm4: '#B79BCB',
};

export const fonts = {
  // from @expo-google-fonts
  gaegu: 'Gaegu_700Bold',
  gaeguReg: 'Gaegu_400Regular',
  body: 'GowunDodum_400Regular',
};

// shadows (iOS + Android elevation)
export const shadowSticker = {
  shadowColor: '#4A3526',
  shadowOffset: { width: 3, height: 3 },
  shadowOpacity: 1,
  shadowRadius: 0,
  elevation: 4,
};
export const shadowSoft = {
  shadowColor: 'rgba(90,50,20,1)',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.32,
  shadowRadius: 12,
  elevation: 8,
};
export const shadowDock = {
  shadowColor: 'rgba(90,50,20,1)',
  shadowOffset: { width: 0, height: 14 },
  shadowOpacity: 0.42,
  shadowRadius: 16,
  elevation: 12,
};
