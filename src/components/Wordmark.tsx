import React from 'react';
import {Text, useColorScheme} from 'react-native';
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

export function Wordmark({size = 'lg'}: WordmarkProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  return (
    <Text
      accessibilityRole="header"
      style={[SIZES[size], {fontFamily: 'Syne_800ExtraBold', color: theme.text}]}>
      Onus
    </Text>
  );
}
