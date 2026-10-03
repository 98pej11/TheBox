import React from 'react';
import {Text, TextProps, useColorScheme} from 'react-native';
import {Colors} from '@/styles/colors';
import {Typography} from '@/styles/typography';

type TextVariant = keyof typeof Typography;
type TextColor = 'primary' | 'secondary';
type TextWeight = '400' | '500' | '600' | '700';

// Noto Sans KR은 굵기별로 별도 파일이라 fontWeight 대신 fontFamily로 지정한다
const FONT_FAMILY_BY_WEIGHT: Record<TextWeight, string> = {
  '400': 'NotoSansKR_400Regular',
  '500': 'NotoSansKR_500Medium',
  '600': 'NotoSansKR_600SemiBold',
  '700': 'NotoSansKR_700Bold',
};

interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: TextColor;
  weight?: TextWeight;
}

export function AppText({
  variant = 'body',
  color = 'primary',
  weight = '400',
  style,
  children,
  ...rest
}: AppTextProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  return (
    <Text
      style={[
        {
          fontSize: Typography[variant],
          color: color === 'primary' ? theme.text : theme.textSecondary,
          fontFamily: FONT_FAMILY_BY_WEIGHT[weight],
        },
        style,
      ]}
      {...rest}>
      {children}
    </Text>
  );
}
