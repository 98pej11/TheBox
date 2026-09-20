import React, {useState, useEffect} from 'react';
import {View, StyleSheet, TouchableOpacity, useColorScheme, Alert, } from 'react-native';
import {AppText} from '@/components/AppText';
import * as Clipboard from 'expo-clipboard';
import QRCode from 'react-native-qrcode-svg';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {Colors} from '@/styles/colors';
import RefreshIcon from '@/statics/icons/refresh.svg';
import LinkIcon from '@/statics/icons/link.svg';
import CameraIcon from '@/statics/icons/Footer/camera.svg';
import {postInvite} from '@/apis';

export default function AddFriend() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  // 서버 초대 토큰 만료 시간이 3분이므로 그에 맞춰 갱신한다
  const INVITE_TOKEN_TTL_SECONDS = 180;

  const [copied, setCopied] = useState(false);
  const [qrTimer, setQrTimer] = useState(INVITE_TOKEN_TTL_SECONDS);
  const [inviteToken, setInviteToken] = useState<string | null>(null);

  const fetchInviteToken = async () => {
    try {
      const response = await postInvite();
      setInviteToken(response.data.token);
      setQrTimer(INVITE_TOKEN_TTL_SECONDS);
    } catch (e) {
      Alert.alert('오류', '초대 코드를 불러오지 못했습니다.');
    }
  };

  useEffect(() => {
    fetchInviteToken();
  }, []);

  useEffect(() => {
    if (!inviteToken) return;
    const interval = setInterval(() => {
      setQrTimer(prev => {
        if (prev <= 1) {
          fetchInviteToken();
          return INVITE_TOKEN_TTL_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [inviteToken]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCopyLink = () => {
    if (!inviteToken) return;
    Clipboard.setStringAsync(`thebox://invite/${inviteToken}`);
    setCopied(true);
    Alert.alert('복사 완료', '링크가 클립보드에 복사되었습니다.');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRefreshQR = () => {
    fetchInviteToken();
  };

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      {/* 버튼 그룹 */}
      <View style={styles.buttonGroup}>
        {/* Link 버튼 */}
        <View style={styles.buttonWrapper}>
          <TouchableOpacity
            style={[
              styles.linkButton,
              {backgroundColor: colorScheme === 'dark' ? '#333' : '#f0f0f0'},
            ]}
            onPress={handleCopyLink}>
            <View style={styles.linkIconContainer}>
              <LinkIcon width={24} height={24} color={theme.text} />
            </View>
          </TouchableOpacity>
          <AppText style={[styles.linkLabel, {color: theme.text}]}>
            {copied ? 'Copied!' : 'Link'}
          </AppText>
        </View>

        {/* QR 스캔 버튼 */}
        <View style={styles.buttonWrapper}>
          <TouchableOpacity
            style={[
              styles.linkButton,
              {backgroundColor: colorScheme === 'dark' ? '#333' : '#f0f0f0'},
            ]}
            onPress={() => navigation.navigate('QRScanner')}>
            <View style={styles.linkIconContainer}>
              <CameraIcon width={24} height={24} color={theme.text} />
            </View>
          </TouchableOpacity>
          <AppText style={[styles.linkLabel, {color: theme.text}]}>Scan</AppText>
        </View>
      </View>

      {/* QR 코드 영역 */}
      <View
        style={[
          styles.qrContainer,
          {backgroundColor: colorScheme === 'dark' ? '#1a1a1a' : '#fff'},
        ]}>
        <QRCode
          value={inviteToken ? `thebox://invite/${inviteToken}` : ' '}
          size={200}
          backgroundColor={colorScheme === 'dark' ? '#1a1a1a' : '#fff'}
          color={colorScheme === 'dark' ? '#fff' : '#000'}
        />
      </View>

      {/* QR 타이머 */}
      <View style={styles.timerContainer}>
        <AppText style={[styles.timerText, {color: qrTimer < 60 ? '#ff3b30' : theme.text}]}>
          {formatTime(qrTimer)}
        </AppText>
        <TouchableOpacity onPress={handleRefreshQR}>
          <RefreshIcon width={20} height={20} color={qrTimer < 60 ? '#ff3b30' : theme.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 40,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 30,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 40,
    marginBottom: 60,
  },
  buttonWrapper: {
    alignItems: 'center',
  },
  linkButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  linkIconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  linkIcon: {
    fontSize: 24,
  },
  linkLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  qrContainer: {
    width: 250,
    height: 250,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    gap: 6,
  },
  timerText: {
    fontSize: 18,
    fontWeight: '500',
  },
  refreshButton: {
    fontSize: 18,
    fontWeight: '500',
    opacity: 0.6,
  },
});
