import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useCodeScanner,
} from 'react-native-vision-camera';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {postAddFriend} from '@/apis/postAddFriend';
import CameraCloseIcon from '@/statics/icons/Camera/camera_close.svg';

export default function QRScanner() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const device = useCameraDevice('back');
  const {hasPermission, requestPermission} = useCameraPermission();
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanned, setScanned] = useState(false);
  const scannedRef = useRef(false);

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission]);

  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: async codes => {
      if (scannedRef.current || isProcessing || codes.length === 0) return;

      const qrValue = codes[0].value;
      if (!qrValue) return;

      scannedRef.current = true;
      setScanned(true);
      setIsProcessing(true);

      // thebox://invite/TOKEN 형식에서 토큰 추출, 아니면 그대로 사용
      const inviteMatch = qrValue.match(/^thebox:\/\/invite\/(.+)$/);
      const token = inviteMatch ? inviteMatch[1] : qrValue;

      let friendId: number | undefined;
      try {
        const result = await postAddFriend(token);
        friendId = result.data.friend.id;
        console.log('✅ 친구 추가 성공:', result);
        Alert.alert('성공', '친구가 추가되었습니다!', [
          {
            text: '프로필 보기',
            onPress: () => navigation.replace('FriendFeed', {id: friendId!}),
          },
          {
            text: '확인',
            onPress: () => navigation.goBack(),
          },
        ]);
      } catch (error: any) {
        console.log('⚠️ 친구 추가 실패:', error?.response?.data || error);
        const errorMessage =
          error?.response?.data?.message || '친구 추가에 실패했습니다.';

        Alert.alert('알림', errorMessage, [
          ...(friendId != null
            ? [{text: '프로필 보기', onPress: () => navigation.replace('FriendFeed', {id: friendId!})}]
            : []),
          {
            text: '확인',
            onPress: () => {
              scannedRef.current = false;
              setScanned(false);
              setIsProcessing(false);
            },
          },
        ]);
      } finally {
        setIsProcessing(false);
      }
    },
  });

  if (!hasPermission) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>카메라 권한이 필요합니다.</Text>
      </View>
    );
  }

  if (device == null) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>카메라를 찾는 중입니다...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={!scanned}
        codeScanner={codeScanner}
      />

      {/* 스캔 가이드 오버레이 */}
      <View style={styles.overlay}>
        <View style={styles.topOverlay} />
        <View style={styles.middleRow}>
          <View style={styles.sideOverlay} />
          <View style={styles.scanArea}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
          <View style={styles.sideOverlay} />
        </View>
        <View style={styles.bottomOverlay}>
          <Text style={styles.guideText}>QR 코드를 스캔하세요</Text>
        </View>
      </View>

      {/* 처리 중 표시 */}
      {isProcessing && (
        <View style={styles.processingOverlay}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.processingText}>친구 추가 중...</Text>
        </View>
      )}

      {/* 닫기 버튼 */}
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => navigation.goBack()}>
        <CameraCloseIcon color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'black',
  },
  message: {
    color: 'white',
    fontSize: 16,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  topOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  middleRow: {
    flexDirection: 'row',
  },
  sideOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  scanArea: {
    width: 250,
    height: 250,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#fff',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  bottomOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 30,
  },
  guideText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  processingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingText: {
    color: 'white',
    fontSize: 16,
    marginTop: 16,
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    padding: 10,
    borderRadius: 25,
  },
});
