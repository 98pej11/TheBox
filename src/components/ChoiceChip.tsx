import React from 'react';
import {TouchableOpacity, StyleSheet, useColorScheme} from 'react-native';
import {AppText} from '@/components/AppText';
import {Colors} from '@/styles/colors';
import {Radius} from '@/styles/radius';

interface ChoiceChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

// 여러 보기 중 하나를 고르는 알약 버튼 (문의 유형, 신고 사유 등)
export function ChoiceChip({label, selected, onPress}: ChoiceChipProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  return (
    <TouchableOpacity
      style={[
        styles.chip,
        {
          backgroundColor: selected ? theme.brand : theme.inputBackground,
          borderColor: selected ? theme.brand : theme.inputBorder,
        },
      ]}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityState={{selected}}
      onPress={onPress}>
      <AppText
        style={[styles.chipText, {color: selected ? theme.onBrand : theme.text}]}>
        {label}
      </AppText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: Radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipText: {
    fontSize: 14,
  },
});
