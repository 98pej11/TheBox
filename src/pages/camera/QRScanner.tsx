import React, {useState, useEffect, useRef} from 'react';
import {View, StyleSheet, TouchableOpacity, ActivityIndicator, } from 'react-native';
import {AppText} from '@/components/AppText';
import {CameraView, useCameraPermissions} from 'expo-camera';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import CameraCloseIcon from '@/statics/icons/Camera/camera_close.svg';
import {StaticColors} from '@/styles/colors';
import {t} from '@/i18n';

export default function QRScanner() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [permission, requestPermission] = useCameraPermissions();
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanned, setScanned] = useState(false);
  const scannedRef = useRef(false);

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  const handleBarCodeScanned = async ({data}: {data: string}) => {
    if (scannedRef.current || isProcessing) return;

    scannedRef.current = true;
    setScanned(true);
    setIsProcessing(true);

    const inviteMatch = data.match(/^(?:onus|thebox):\/\/invite\/(.+)$/);
    const token = inviteMatch ? inviteMatch[1] : data;

    // 스캔만으로는 친구가 되지 않는다. 초대 링크와 같은 확인 화면을 거친다
    navigation.replace('InviteConfirm', {token});
  };

  if (!permission?.granted) {
    return (
      <View style={styles.center}>
        <AppText style={styles.message}>{t('카메라 권한이 필요해요.')}</AppText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      />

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
          <AppText style={styles.guideText}>{t('QR 스캔')}</AppText>
        </View>
      </View>

      {isProcessing && (
        <View style={styles.processingOverlay}>
          <ActivityIndicator size="large" color={StaticColors.onMedia} />
          <AppText style={styles.processingText}>{t('친구 추가 중...')}</AppText>
        </View>
      )}

      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => navigation.goBack()}>
        <CameraCloseIcon color={StaticColors.onMedia} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: StaticColors.mediaBackground,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: StaticColors.mediaBackground,
  },
  message: {
    color: StaticColors.onMedia,
    fontSize: 16,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  topOverlay: {
    flex: 1,
    backgroundColor: StaticColors.scrimStrong,
  },
  middleRow: {
    flexDirection: 'row',
  },
  sideOverlay: {
    flex: 1,
    backgroundColor: StaticColors.scrimStrong,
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
    borderColor: StaticColors.onMedia,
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
    backgroundColor: StaticColors.scrimStrong,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 30,
  },
  guideText: {
    color: StaticColors.onMedia,
    fontSize: 16,
    fontWeight: '500',
  },
  processingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: StaticColors.scrimStrong,
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingText: {
    color: StaticColors.onMedia,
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
