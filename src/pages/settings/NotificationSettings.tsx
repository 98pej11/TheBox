import React, {useEffect, useState} from 'react';
import {View, Switch, ScrollView, ActivityIndicator, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import {getNotificationSettings, patchNotificationSettings} from '@/apis';
import {NotificationSettings as Settings} from '@/types/notificationTypes';
import {getSettingsStyles} from './settings.styles';
import {Colors} from '@/styles/colors';
import {showToast} from '@/stores/toastStore';
import {t} from '@/i18n';

type ToggleKey = keyof Settings;

const ITEMS: {
  key: ToggleKey;
  title: string;
  subtitle: string;
}[] = [
  {
    key: 'chatNotificationEnabled',
    title: t('채팅 알림'),
    subtitle: t('새 채팅 메시지 푸시 알림을 받습니다.'),
  },
  {
    key: 'activityNotificationEnabled',
    title: t('활동 알림'),
    subtitle: t('반응, 태그, 친구 수락 알림을 받습니다.'),
  },
  {
    key: 'readReceiptsEnabled',
    title: t('읽음 표시'),
    subtitle:
      t('채팅 읽음 표시를 상대에게 노출합니다. 서로 켜져 있어야 표시됩니다.'),
  },
  {
    key: 'locationCaptureEnabled',
    title: t('위치 저장'),
    subtitle: t('게시물에 붙인 장소의 이름과 좌표를 저장합니다. 끄면 위치 없이 올라갑니다.'),
  },
];

const NotificationSettings = () => {
  const colorScheme = useColorScheme();
  const S = getSettingsStyles(colorScheme);
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  // 갱신 중인 항목 (연타 방지)
  const [pendingKey, setPendingKey] = useState<ToggleKey | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await getNotificationSettings();
        setSettings(data);
      } catch (error) {
        showToast(t('알림 설정을 불러오지 못했습니다.'));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleToggle = async (key: ToggleKey, value: boolean) => {
    if (!settings || pendingKey) {
      return;
    }

    // 낙관적 업데이트 후 실패 시 롤백
    const prev = settings[key];
    setSettings({...settings, [key]: value});
    setPendingKey(key);

    try {
      const updated = await patchNotificationSettings({[key]: value});
      // 서버 응답을 신뢰하여 최종 상태 동기화
      setSettings(cur => (cur ? {...cur, ...updated} : updated));
    } catch (error) {
      setSettings(cur => (cur ? {...cur, [key]: prev} : cur));
      showToast(t('설정을 변경하지 못했습니다. 다시 시도해 주세요.'));
    } finally {
      setPendingKey(null);
    }
  };

  if (loading) {
    return (
      <View style={[S.container, S.center]}>
        <ActivityIndicator size="large" color={theme.buttonPrimary} />
      </View>
    );
  }

  if (!settings) {
    return null;
  }

  return (
    <ScrollView style={S.container} contentContainerStyle={S.content}>
      <View style={S.section}>
        <View style={S.card}>
          {ITEMS.map((item, index) => (
            <View
              key={item.key}
              style={[S.row, index < ITEMS.length - 1 && S.rowDivider]}>
              <View style={S.rowTextWrap}>
                <AppText style={S.rowTitle}>{item.title}</AppText>
                <AppText style={S.rowSubtitle}>{item.subtitle}</AppText>
              </View>
              <Switch
                value={!!settings[item.key]}
                onValueChange={v => handleToggle(item.key, v)}
                disabled={pendingKey !== null}
                trackColor={{false: theme.borderStrong, true: theme.buttonPrimary}}
              />
            </View>
          ))}
        </View>
        <AppText style={S.sectionFooter}>
          {t('읽음 표시는 나와 상대방이 모두 켜 두었을 때만 서로에게 보입니다.')}
        </AppText>
      </View>
    </ScrollView>
  );
};

export default NotificationSettings;
