import React from 'react';
import {Modal, StyleSheet, View, useColorScheme} from 'react-native';
import {AppText} from '@/components/AppText';
import {Button} from '@/components/Button';
import {Colors} from '@/styles/colors';
import {t} from '@/i18n';

interface Props {
  visible: boolean;
  onAnswer: (agreed: boolean) => void;
}

// 게시물 위치를 저장하기 전에 앱 안에서 고지하고 동의를 받는다 (시스템 위치 권한 팝업과 별개).
// 답은 PATCH /notifications/settings 의 locationCaptureEnabled 로 보낸다
export function LocationConsentModal({visible, onAnswer}: Props) {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const points = [
    t('게시물에 장소를 붙이면, 고른 장소(또는 현재 위치)의 이름과 좌표를 게시물과 함께 저장해요.'),
    t('저장된 위치는 내 친구에게만 보여요.'),
    t('주변 장소를 찾을 때 보내는 현재 위치는 저장하지 않아요.'),
    t('설정 > 알림 설정에서 언제든 끌 수 있어요.'),
  ];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => onAnswer(false)}>
      <View style={styles.overlay}>
        <View style={[styles.card, {backgroundColor: theme.cardBackground}]}>
          <AppText style={[styles.title, {color: theme.text}]}>{t('위치 저장 안내')}</AppText>
          {points.map(p => (
            <AppText key={p} style={[styles.point, {color: theme.textSecondary}]}>
              {`•  ${p}`}
            </AppText>
          ))}
          <Button style={styles.button} onPress={() => onAnswer(true)}>
            {t('동의하고 계속')}
          </Button>
          <Button style={styles.button} variant="secondary" onPress={() => onAnswer(false)}>
            {t('동의 안 함')}
          </Button>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  card: {borderRadius: 20, padding: 24},
  title: {fontSize: 18, fontWeight: '700', marginBottom: 16},
  point: {fontSize: 14, lineHeight: 21, marginBottom: 8},
  button: {marginTop: 12},
});
