import React from 'react';
import {StyleSheet, TouchableOpacity, TouchableOpacityProps, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import {Colors} from '@/styles/colors';
import {Radius} from '@/styles/radius';
import {Typography} from '@/styles/typography';

type ButtonVariant = 'primary' | 'secondary';

interface ButtonProps extends TouchableOpacityProps {
  children: React.ReactNode;
  variant?: ButtonVariant;
}

export function Button({
  children,
  variant = 'primary',
  style,
  ...rest
}: ButtonProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const isPrimary = variant === 'primary';

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      style={[
        styles.base,
        {
          backgroundColor: isPrimary
            ? theme.buttonPrimary
            : theme.buttonSecondary,
          borderColor: isPrimary
            ? theme.buttonPrimary
            : theme.buttonSecondaryBorder,
        },
        style,
      ]}
      {...rest}>
      <AppText
        style={[
          styles.text,
          {color: isPrimary ? theme.onBrand : theme.buttonTextSecondary},
        ]}>
        {children}
      </AppText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 50,
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  text: {
    fontSize: Typography.bodyLarge,
    fontWeight: '600',
  },
});
