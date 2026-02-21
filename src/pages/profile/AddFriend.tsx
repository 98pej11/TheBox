import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  Alert,
} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import QRCode from 'react-native-qrcode-svg';
import {Colors} from '@/styles/colors';
import {accountStore} from '@/stores/accountStore';
import RefreshIcon from '@/statics/icons/refresh.svg';
import LinkIcon from '@/statics/icons/link.svg';

export default function AddFriend() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const [copied, setCopied] = useState(false);
  const [qrTimer, setQrTimer] = useState(300); // 5분 = 300초

  // 내 프로필 딥링크 URL (thebox://profile/{userId})
  const myProfileUrl = `thebox://profile/${accountStore.userId}`;

  // QR 타이머 (백엔드 QR 구현 후 사용)
  useEffect(() => {
    const interval = setInterval(() => {
      setQrTimer(prev => {
        if (prev <= 0) {
          // TODO: QR 코드 갱신 API 호출
          return 300;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCopyLink = () => {
    Clipboard.setString(myProfileUrl);
    setCopied(true);
    Alert.alert('복사 완료', '링크가 클립보드에 복사되었습니다.');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRefreshQR = () => {
    setQrTimer(300);
    // TODO: QR 코드 갱신 API 호출
  };

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      {/* Link 버튼 */}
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
      <Text style={[styles.linkLabel, {color: theme.text}]}>
        {copied ? 'Copied!' : 'Link'}
      </Text>

      {/* QR 코드 영역 */}
      <View
        style={[
          styles.qrContainer,
          {backgroundColor: colorScheme === 'dark' ? '#1a1a1a' : '#fff'},
        ]}>
        <QRCode
          value={myProfileUrl}
          size={200}
          backgroundColor={colorScheme === 'dark' ? '#1a1a1a' : '#fff'}
          color={colorScheme === 'dark' ? '#fff' : '#000'}
        />
      </View>

      {/* QR 타이머 */}
      <View style={styles.timerContainer}>
        <Text style={[styles.timerText, {color: qrTimer < 60 ? '#ff3b30' : theme.text}]}>
          {formatTime(qrTimer)}
        </Text>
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
    marginBottom: 60,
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
