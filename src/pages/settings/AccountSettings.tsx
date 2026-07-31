import React from 'react';
import {View, Text, TouchableOpacity, ScrollView, useColorScheme} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {getSettingsStyles} from './settings.styles';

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
      <Text style={destructive ? S.rowTitleDestructive : S.rowTitle}>
        {title}
      </Text>
      {subtitle ? <Text style={S.rowSubtitle}>{subtitle}</Text> : null}
    </View>
    <Text style={S.chevron}>›</Text>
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
        <Text style={S.sectionHeader}>알림</Text>
        <View style={S.card}>
          <SettingsRow
            S={S}
            title="알림 설정"
            subtitle="채팅·활동 알림과 읽음 표시를 관리합니다"
            onPress={() => navigation.navigate('NotificationSettings')}
          />
        </View>
      </View>

      <View style={S.section}>
        <Text style={S.sectionHeader}>계정</Text>
        <View style={S.card}>
          <SettingsRow
            S={S}
            title="비밀번호 변경"
            onPress={() => navigation.navigate('PasswordChange')}
            divider
          />
          <SettingsRow
            S={S}
            title="회원 탈퇴"
            destructive
            onPress={() => navigation.navigate('DeleteAccount')}
          />
        </View>
      </View>
    </ScrollView>
  );
};

export default AccountSettings;
