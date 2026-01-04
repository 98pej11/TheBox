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
import {Colors} from '@/styles/colors';
import {accountStore} from '@/stores/accountStore';

// 웹 랜딩페이지 기본 URL (실제 서버 URL로 변경 필요)
const WEB_LANDING_BASE_URL = 'https://yourserver.com/landing';

export default function AddFriend() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const [copied, setCopied] = useState(false);
  const [qrTimer, setQrTimer] = useState(300); // 5분 = 300초

  // 내 프로필 딥링크 URL 생성
  const myProfileUrl = `${WEB_LANDING_BASE_URL}/?path=profile&id=${accountStore.userId}`;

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
      <Text style={[styles.subtitle, {color: theme.text}]}>
        Find a friend From other app
      </Text>

      {/* Link 버튼 */}
      <TouchableOpacity
        style={[styles.linkButton, {backgroundColor: colorScheme === 'dark' ? '#333' : '#f0f0f0'}]}
        onPress={handleCopyLink}>
        <View style={styles.linkIconContainer}>
          <Text style={[styles.linkIcon, {color: theme.text}]}>🔗</Text>
        </View>
      </TouchableOpacity>
      <Text style={[styles.linkLabel, {color: theme.text}]}>
        {copied ? 'Copied!' : 'Link'}
      </Text>

      {/* QR 코드 영역 */}
      <View style={[styles.qrContainer, {backgroundColor: colorScheme === 'dark' ? '#1a1a1a' : '#f5f5f5'}]}>
        <View style={styles.qrPlaceholder}>
          <Text style={styles.qrPlaceholderText}>QR Code</Text>
          <Text style={styles.qrPlaceholderSubtext}>백엔드 연동 예정</Text>
        </View>
      </View>

      {/* QR 타이머 */}
      <View style={styles.timerContainer}>
        <Text style={[styles.timerText, {color: theme.text}]}>
          {formatTime(qrTimer)}
        </Text>
        <TouchableOpacity onPress={handleRefreshQR}>
          <Text style={[styles.refreshButton, {color: theme.text}]}>✕</Text>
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
    marginBottom: 40,
  },
  qrContainer: {
    width: 250,
    height: 250,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  qrPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrPlaceholderText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#999',
    marginBottom: 8,
  },
  qrPlaceholderSubtext: {
    fontSize: 14,
    color: '#aaa',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    gap: 12,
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
