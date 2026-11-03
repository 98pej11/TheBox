import React from 'react';
import {View, Text, useColorScheme} from 'react-native';
import Svg, {Defs, LinearGradient, Stop, Rect, Circle} from 'react-native-svg';
import {Colors} from '@/styles/colors';

interface WordmarkProps {
  // 'lg': 온보딩, 'sm': 피드 헤더
  size?: 'lg' | 'sm';
}

// letterSpacing은 시안의 em 값(-0.04em / -0.03em)을 px로 환산한 값
const SIZES = {
  lg: {fontSize: 44, lineHeight: 48, letterSpacing: -1.76},
  sm: {fontSize: 19, lineHeight: 24, letterSpacing: -0.57},
};

// 시안(글자 60px 기준)의 비율: 스위치 77×42, n 앞 4px, us 앞 5px
const SWITCH_WIDTH_RATIO = 77 / 60;
const SWITCH_HEIGHT_RATIO = 42 / 60;
const N_GAP_RATIO = 4 / 60;
const US_GAP_RATIO = 5 / 60;

// "말랑 스위치" 로고 — O 자리에 켜진 스위치(손잡이 둘)가 들어가고, us는 브랜드 색이다
export function Wordmark({size = 'lg'}: WordmarkProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const textStyle = SIZES[size];
  const {fontSize} = textStyle;
  // 손잡이는 그라데이션 위에 뚫린 구멍처럼 보이도록 바탕색을 쓴다
  const knobColor = colorScheme === 'dark' ? theme.background : theme.surface;
  const gradientId = `onusSwitch-${size}`;
  const switchWidth = fontSize * SWITCH_WIDTH_RATIO;
  const switchHeight = fontSize * SWITCH_HEIGHT_RATIO;

  // 스위치와 간격은 Text 안의 인라인 뷰로 넣는다 — 인라인 뷰는 아래쪽 변이 글자 밑선에 맞춰진다
  return (
    <Text
      accessibilityRole="header"
      accessibilityLabel="Onus"
      style={[textStyle, {fontFamily: 'Syne_800ExtraBold', color: theme.text}]}>
      <View style={{width: switchWidth, height: switchHeight}}>
        <Svg width={switchWidth} height={switchHeight} viewBox="0 0 124 68">
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={theme.gradientFrom} />
              <Stop offset="1" stopColor={theme.gradientTo} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="124" height="68" rx="34" fill={`url(#${gradientId})`} />
          <Circle cx="62" cy="34" r="24" fill={knobColor} fillOpacity={0.7} />
          <Circle cx="88" cy="34" r="24" fill={knobColor} />
        </Svg>
      </View>
      <View style={{width: fontSize * N_GAP_RATIO}} />
      n
      <View style={{width: fontSize * US_GAP_RATIO}} />
      <Text style={{color: theme.brand}}>us</Text>
    </Text>
  );
}
