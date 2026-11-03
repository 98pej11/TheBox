import React from 'react';
import {StyleSheet, View, ViewProps, useColorScheme} from 'react-native';
import {Colors} from '@/styles/colors';
import {Radius} from '@/styles/radius';
import {Spacing} from '@/styles/spacing';

export function Card({style, children, ...rest}: ViewProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  return (
    <View
      style={[
        styles.base,
        {backgroundColor: theme.cardBackground, borderColor: theme.border},
        style,
      ]}
      {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
  },
});
