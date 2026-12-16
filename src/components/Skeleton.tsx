import React, {useEffect, useRef} from 'react';
import {Animated, Dimensions, StyleSheet, View, ViewStyle, useColorScheme} from 'react-native';
import {getTheme} from '@/styles/colors';
import {t} from '@/i18n';

// 스피너 대신 "곧 이런 모양이 나온다"를 먼저 보여 주는 자리표시자.
// 화면당 한 번만 애니메이션을 돌리고 그 안의 박스들이 같이 깜빡이게 한다.
function usePulse() {
  const v = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, {toValue: 1, duration: 700, useNativeDriver: true}),
        Animated.timing(v, {toValue: 0.5, duration: 700, useNativeDriver: true}),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v]);
  return v;
}

function Box({style}: {style: ViewStyle}) {
  const theme = getTheme(useColorScheme());
  return <View style={[{backgroundColor: theme.elevated, borderRadius: 6}, style]} />;
}

/** 아바타 + 두 줄 텍스트 행 (알림·친구·채팅 목록) */
export function SkeletonList({rows = 8, avatarSize = 44}: {rows?: number; avatarSize?: number}) {
  const opacity = usePulse();
  return (
    <Animated.View style={{opacity}} accessibilityLabel={t('불러오는 중')} accessible>
      {Array.from({length: rows}).map((_, i) => (
        <View key={i} style={styles.row}>
          <Box style={{width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2}} />
          <View style={styles.lines}>
            <Box style={{height: 12, width: i % 2 ? '55%' : '70%'}} />
            <Box style={{height: 10, width: '35%', marginTop: 8}} />
          </View>
        </View>
      ))}
    </Animated.View>
  );
}

/** 카드 여러 장 (위시리스트) */
export function SkeletonCards({count = 4}: {count?: number}) {
  const opacity = usePulse();
  return (
    <Animated.View style={[styles.cards, {opacity}]} accessibilityLabel={t('불러오는 중')} accessible>
      {Array.from({length: count}).map((_, i) => (
        <Box key={i} style={{height: 72, borderRadius: 16, marginBottom: 12}} />
      ))}
    </Animated.View>
  );
}

/** 3열 정사각 그리드 (프로필 게시물) */
export function SkeletonGrid({count = 12}: {count?: number}) {
  const opacity = usePulse();
  const size = (Dimensions.get('window').width - 4) / 3;
  return (
    <Animated.View style={[styles.grid, {opacity}]} accessibilityLabel={t('불러오는 중')} accessible>
      {Array.from({length: count}).map((_, i) => (
        <Box key={i} style={{width: size, height: size, margin: 0.5, borderRadius: 0}} />
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  lines: {
    flex: 1,
    marginLeft: 12,
  },
  cards: {
    padding: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
