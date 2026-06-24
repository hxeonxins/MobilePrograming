import React from 'react';
import Svg, { Defs, LinearGradient, Stop, Rect, Circle, Ellipse, Path, G, Line } from 'react-native-svg';
import { colors as c } from '../theme';

type Prayed = Record<string, boolean>;

function Fruit({ cx, cy, done }: { cx: number; cy: number; done: boolean }) {
  return (
    <G>
      {/* 기도 완료 시 은은한 빛 */}
      {done && <Circle cx={cx} cy={cy} r={16} fill="#FFF8A0" opacity={0.5} />}
      {/* 열매 본체 */}
      <Circle cx={cx} cy={cy + 1} r={9.5} fill={done ? '#D4960C' : '#B83820'} />
      <Circle cx={cx} cy={cy} r={9} fill={done ? '#F8CC30' : '#E85830'} />
      {/* 하이라이트 */}
      <Circle cx={cx - 3} cy={cy - 3} r={2.8} fill="rgba(255,255,255,0.38)" />
      {/* 꼭지 */}
      <Line x1={cx} y1={cy - 9} x2={cx + 2} y2={cy - 15} stroke="#5E7A3C" strokeWidth={1.8} strokeLinecap="round" />
      {/* 잎사귀 */}
      <Path
        d={`M${cx + 2} ${cy - 14} Q${cx + 8} ${cy - 18} ${cx + 8} ${cy - 11}`}
        stroke="#5E7A3C" strokeWidth={1.5} fill="none" strokeLinecap="round"
      />
    </G>
  );
}

export default function Scene({ width, scale, prayed = {} }: { width: number; scale: number; prayed?: Prayed }) {
  return (
    <Svg width={width} height={844 * scale} viewBox="0 0 390 844">
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={c.sky0} />
          <Stop offset="0.42" stopColor={c.sky1} />
          <Stop offset="0.74" stopColor={c.sky2} />
          <Stop offset="1" stopColor={c.sky3} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="390" height="560" fill="url(#sky)" />

      {/* moon + stars */}
      <Circle cx="312" cy="96" r="36" fill={c.moon} />
      <Circle cx="300" cy="86" r="7" fill="#EFD9AC" opacity={0.6} />
      <Circle cx="322" cy="110" r="5" fill="#EFD9AC" opacity={0.6} />
      <G fill={c.star}>
        <Circle cx="60" cy="70" r="2.4" />
        <Circle cx="120" cy="120" r="1.8" />
        <Circle cx="200" cy="60" r="2.2" />
        <Circle cx="250" cy="150" r="1.6" />
        <Circle cx="40" cy="160" r="1.7" />
        <Circle cx="160" cy="40" r="1.5" />
      </G>

      {/* hills */}
      <Path d="M0,438 Q120,402 250,426 Q330,440 390,420 L390,560 L0,560 Z" fill={c.hillA} />
      <Path d="M0,520 Q160,486 390,514 L390,844 L0,844 Z" fill={c.hillB} />
      <Path d="M0,640 Q150,612 390,636 L390,844 L0,844 Z" fill={c.hillC} />

      {/* wildflowers */}
      <G>
        <Path d="M110,802 v-16" stroke="#5E7A3C" strokeWidth="2.5" strokeLinecap="round" />
        <Circle cx="110" cy="783" r="5" fill="#E7B7D0" />
        <Path d="M330,786 v-16" stroke="#5E7A3C" strokeWidth="2.5" strokeLinecap="round" />
        <Circle cx="330" cy="767" r="5" fill="#8FC0CE" />
      </G>

      {/* CHURCH */}
      <G>
        <Rect x="206" y="372" width="74" height="104" rx="4" fill={c.wall} />
        <Path d="M204,374 L243,338 L282,374 Z" fill={c.roof} />
        <Rect x="160" y="330" width="50" height="146" rx="4" fill={c.wall2} />
        <Path d="M157,332 L185,262 L213,332 Z" fill={c.roof2} />
        <Path d="M185,262 L185,238 M176,248 L194,248" stroke="#5A3D28" strokeWidth="4" strokeLinecap="round" />
        <Rect x="176" y="350" width="18" height="26" rx="9" fill={c.window} />
        <Path d="M232,476 L232,432 Q243,418 254,432 L254,476 Z" fill={c.door} />
        <Line x1="243" y1="432" x2="243" y2="476" stroke="#3F2716" strokeWidth="2" />
        <Rect x="214" y="392" width="14" height="22" rx="7" fill={c.window} />
        <Rect x="258" y="392" width="14" height="22" rx="7" fill={c.window} />
      </G>

      {/* TREE */}
      <G>
        <Rect x="320" y="352" width="26" height="150" rx="10" fill={c.trunk} />
        <Ellipse cx="338" cy="300" rx="78" ry="72" fill={c.leafA} />
        <Circle cx="288" cy="318" r="34" fill={c.leafB} />
        <Circle cx="380" cy="312" r="38" fill={c.leafC} />
        <Circle cx="330" cy="252" r="34" fill={c.leafB} />
        <Circle cx="356" cy="338" r="26" fill={c.leafD} />

        {/* 기도 열매 — 기도하면 황금빛으로 바뀜 */}
        <Fruit cx={316} cy={304} done={!!prayed.m1} />
        <Fruit cx={358} cy={258} done={!!prayed.m2} />
        <Fruit cx={330} cy={352} done={!!prayed.m3} />
        <Fruit cx={376} cy={316} done={!!prayed.m4} />
      </G>

      {/* CAMPFIRE */}
      <G>
        <Ellipse cx="96" cy="706" rx="86" ry="56" fill={c.glow} opacity={0.5} />
        <Rect x="52" y="708" width="88" height="20" rx="10" fill="#7A5230" transform="rotate(11 96 718)" />
        <Rect x="52" y="708" width="88" height="20" rx="10" fill="#8A5E38" transform="rotate(-11 96 718)" />
        <Path d="M96,712 C70,690 78,654 92,636 C96,656 104,652 102,640 C120,656 122,690 110,706 C116,694 118,684 116,676 C126,690 124,706 112,714 Z" fill={c.fireDeep} />
        <Path d="M96,712 C82,696 84,668 96,652 C100,668 106,664 104,656 C116,672 114,696 102,708 Z" fill={c.fireMid} />
        <Path d="M97,710 C90,700 90,684 98,672 C102,684 106,682 104,676 C112,688 108,702 100,708 Z" fill={c.fireLight} />
      </G>

      {/* SLEEPING CAT */}
      <G>
        <Ellipse cx="44" cy="742" rx="34" ry="20" fill={c.catBody} />
        <Path d="M16,744 q-14,-2 -20,6 q14,8 24,0" fill={c.catBody} />
        <Circle cx="20" cy="730" r="13" fill={c.catBody} />
        <Path d="M11,722 l-3,-9 l9,4 Z M27,720 l4,-9 l3,9 Z" fill={c.catEarInner} />
        <Path d="M30,738 q14,-6 18,-2" stroke="#C98A4C" strokeWidth="3" fill="none" strokeLinecap="round" />
        <Path d="M14,724 q4,-3 9,0" stroke="#7A5230" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </G>

      {/* BIBLE on stump */}
      <G>
        <Ellipse cx="186" cy="748" rx="26" ry="11" fill="#9A6B40" />
        <Rect x="160" y="720" width="52" height="30" rx="4" fill={c.trunk} />
        <Ellipse cx="186" cy="720" rx="26" ry="9" fill="#BE8C56" />
        <Path d="M162,716 L186,710 L186,694 L162,700 Z" fill="#FBF3E0" />
        <Path d="M210,716 L186,710 L186,694 L210,700 Z" fill="#F3E7CC" />
        <Path d="M186,710 L186,694" stroke="#6A4427" strokeWidth="2" />
        <Path d="M186,694 L186,690 M183,690 L189,690" stroke={c.roof} strokeWidth="2" strokeLinecap="round" />
      </G>
    </Svg>
  );
}
