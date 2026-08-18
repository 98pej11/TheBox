import {StyleSheet, ColorSchemeName} from 'react-native';
import {Colors} from '@/styles/colors';

// 계정 관리 화면들(계정 관리 허브, 알림 설정, 비밀번호 변경, 회원 탈퇴)이
// 공유하는 스타일. 통일감 있는 iOS 설정 스타일의 그룹 리스트 + 폼.
export const getSettingsStyles = (colorScheme: ColorSchemeName) => {
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const isDark = colorScheme === 'dark';

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    content: {
      paddingVertical: 16,
    },
    // 섹션 (그룹)
    section: {
      marginBottom: 28,
    },
    sectionHeader: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      paddingHorizontal: 20,
      marginBottom: 8,
    },
    sectionFooter: {
      fontSize: 13,
      color: theme.textSecondary,
      lineHeight: 18,
      paddingHorizontal: 20,
      marginTop: 8,
    },
    card: {
      backgroundColor: theme.cardBackground,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: theme.border,
    },
    // 리스트 행
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 54,
      paddingHorizontal: 20,
      paddingVertical: 12,
      backgroundColor: theme.cardBackground,
    },
    rowDivider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    rowTextWrap: {
      flex: 1,
      marginRight: 12,
    },
    rowTitle: {
      fontSize: 16,
      color: theme.text,
    },
    rowTitleDestructive: {
      fontSize: 16,
      color: '#FF3B30',
    },
    rowSubtitle: {
      fontSize: 13,
      color: theme.textSecondary,
      marginTop: 3,
      lineHeight: 18,
    },
    chevron: {
      fontSize: 20,
      color: theme.textSecondary,
      marginLeft: 4,
    },
    // 폼 (비밀번호 변경)
    fieldGroup: {
      paddingHorizontal: 20,
      gap: 8,
    },
    label: {
      fontSize: 14,
      color: theme.textSecondary,
      marginTop: 16,
      marginBottom: 6,
    },
    input: {
      backgroundColor: theme.inputBackground,
      borderColor: theme.inputBorder,
      borderWidth: 1,
      height: 50,
      paddingHorizontal: 16,
      borderRadius: 12,
      fontSize: 16,
      color: theme.text,
    },
    inputError: {
      borderColor: '#FF3B30',
    },
    helperText: {
      fontSize: 13,
      color: theme.textSecondary,
      marginTop: 6,
      lineHeight: 18,
    },
    errorText: {
      fontSize: 13,
      color: '#FF3B30',
      marginTop: 6,
      lineHeight: 18,
    },
    // 하단 주요 버튼
    primaryButton: {
      backgroundColor: theme.buttonPrimary,
      height: 52,
      borderRadius: 26,
      justifyContent: 'center',
      alignItems: 'center',
      marginHorizontal: 20,
      marginTop: 28,
    },
    primaryButtonDisabled: {
      opacity: 0.4,
    },
    primaryButtonText: {
      color: '#ffffff',
      fontSize: 16,
      fontWeight: '600',
    },
    destructiveButton: {
      backgroundColor: isDark ? '#2a1416' : '#FFEBEB',
      height: 52,
      borderRadius: 26,
      justifyContent: 'center',
      alignItems: 'center',
      marginHorizontal: 20,
      marginTop: 28,
    },
    destructiveButtonText: {
      color: '#FF3B30',
      fontSize: 16,
      fontWeight: '600',
    },
    // 로딩
    center: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    // 회원 탈퇴 안내
    warnBody: {
      paddingHorizontal: 20,
    },
    warnTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: theme.text,
      marginTop: 8,
    },
    warnList: {
      marginTop: 16,
      gap: 12,
    },
    warnItem: {
      flexDirection: 'row',
    },
    warnBullet: {
      fontSize: 15,
      color: theme.text,
      lineHeight: 18,
    },
    warnText: {
      flex: 1,
      fontSize: 15,
      color: theme.text,
      lineHeight: 18,
    },
  });
};
