import React from 'react';
import {StyleSheet, View, useColorScheme} from 'react-native';
import {AppText} from '@/components/AppText';
import {Button} from '@/components/Button';
import {getTheme} from '@/styles/colors';
import type {SvgProps} from 'react-native-svg';

interface EmptyStateProps {
  // 앱의 다른 곳과 같은 SVG 라인 아이콘 (statics/icons)
  icon?: React.FC<SvgProps>;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

// 빈 화면은 "없다"에서 끝내지 않고 왜 비었는지 + 다음에 할 일을 함께 보여 준다.
// lineBreakStrategyIOS: 한국어가 음절 중간에서 끊기지 않게 어절 단위로 줄바꿈
export function EmptyState({icon: Icon, title, description, actionLabel, onAction}: EmptyStateProps) {
  const theme = getTheme(useColorScheme());
  return (
    <View style={styles.container}>
      {Icon ? (
        <View style={[styles.iconCircle, {backgroundColor: theme.elevated}]}>
          <Icon width={30} height={30} color={theme.textSecondary} />
        </View>
      ) : null}
      <AppText lineBreakStrategyIOS="hangul-word" style={[styles.title, {color: theme.text}]}>{title}</AppText>
      {description ? (
        <AppText lineBreakStrategyIOS="hangul-word" style={[styles.description, {color: theme.textSecondary}]}>{description}</AppText>
      ) : null}
      {actionLabel && onAction ? (
        <Button onPress={onAction} style={styles.button}>
          {actionLabel}
        </Button>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 48,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 6,
  },
  button: {
    marginTop: 20,
    alignSelf: 'center',
    paddingHorizontal: 28,
  },
});
