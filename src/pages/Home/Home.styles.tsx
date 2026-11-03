import {StyleSheet} from 'react-native';
import {Spacing} from '@/styles/spacing';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  logoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonBox: {
    paddingHorizontal: 70,
    paddingBottom: 50, // 안전 영역을 위한 여백
    gap: Spacing.md, // 버튼 간 간격
  },
});
