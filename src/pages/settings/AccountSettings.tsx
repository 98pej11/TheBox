import React from 'react';
import {View, TouchableOpacity, ScrollView, Linking, useColorScheme} from 'react-native';
import {AppText} from '@/components/AppText';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {getSettingsStyles} from './settings.styles';
import {t} from '@/i18n';
import {TERMS_URL, PRIVACY_URL} from '@/apis/apiEndpoints';

type Styles = ReturnType<typeof getSettingsStyles>;

const SettingsRow = ({
  S,
  title,
  subtitle,
  onPress,
  destructive,
  divider,
}: {
  S: Styles;
  title: string;
  subtitle?: string;
  onPress: () => void;
  destructive?: boolean;
  divider?: boolean;
}) => (
  <TouchableOpacity
    style={[S.row, divider && S.rowDivider]}
    activeOpacity={0.6}
    onPress={onPress}>
    <View style={S.rowTextWrap}>
      <AppText style={destructive ? S.rowTitleDestructive : S.rowTitle}>
        {title}
      </AppText>
      {subtitle ? <AppText style={S.rowSubtitle}>{subtitle}</AppText> : null}
    </View>
    <AppText style={S.chevron}>›</AppText>
  </TouchableOpacity>
);

// 계정 관리 허브 — 마이피드 우측 상단 메뉴 > 계정 관리에서 진입
const AccountSettings = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const S = getSettingsStyles(colorScheme);

  return (
    <ScrollView style={S.container} contentContainerStyle={S.content}>
      <View style={S.section}>
        <AppText style={S.sectionHeader}>{t('알림')}</AppText>
        <View style={S.card}>
          <SettingsRow
            S={S}
            title={t('알림 설정')}
            subtitle={t('채팅·활동 알림과 읽음 표시를 관리합니다')}
            onPress={() => navigation.navigate('NotificationSettings')}
          />
        </View>
      </View>

      <View style={S.section}>
        <AppText style={S.sectionHeader}>{t('친구')}</AppText>
        <View style={S.card}>
          <SettingsRow
            S={S}
            title={t('사용자 차단 관리')}
            onPress={() => navigation.navigate('BlockedUsers')}
          />
        </View>
      </View>

      <View style={S.section}>
        <AppText style={S.sectionHeader}>{t('계정')}</AppText>
        <View style={S.card}>
          <SettingsRow
            S={S}
            title={t('비밀번호 변경')}
            onPress={() => navigation.navigate('PasswordChange')}
            divider
          />
          <SettingsRow
            S={S}
            title={t('회원 탈퇴')}
            destructive
            onPress={() => navigation.navigate('DeleteAccount')}
          />
        </View>
      </View>

      <View style={S.section}>
        <AppText style={S.sectionHeader}>{t('약관 및 정책')}</AppText>
        <View style={S.card}>
          <SettingsRow
            S={S}
            title={t('이용약관')}
            onPress={() => Linking.openURL(TERMS_URL)}
            divider
          />
          <SettingsRow
            S={S}
            title={t('개인정보처리방침')}
            onPress={() => Linking.openURL(PRIVACY_URL)}
          />
        </View>
      </View>
    </ScrollView>
  );
};

export default AccountSettings;
