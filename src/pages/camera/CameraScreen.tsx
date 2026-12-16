import React, {useRef, useState, useEffect} from 'react';
import {View, StyleSheet, TouchableOpacity, Image, Dimensions, PanResponder, } from 'react-native';
import {AppText} from '@/components/AppText';
import {CameraView, CameraType, useCameraPermissions} from 'expo-camera';
import {Video, ResizeMode} from 'expo-av';
import {RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';

type CameraScreenRouteProp = RouteProp<RootStackParamList, 'CameraScreen'>;

// 서버가 5초 초과 영상 업로드를 400으로 거부함
const MAX_VIDEO_DURATION = 5;
import CameraSwitchIcon from '@/statics/icons/Camera/camera_switch.svg';
import CameraCloseIcon from '@/statics/icons/Camera/camera_close.svg';
import CameraUploadIcon from '@/statics/icons/Camera/camera_upload.svg';
import CameraRevertIcon from '@/statics/icons/Camera/camera_revert.svg';
import CameraFlashIcon from '@/statics/icons/Camera/camera_flash.svg';
import {StaticColors} from '@/styles/colors';
import {t} from '@/i18n';

export default function CameraScreen() {
  const [cameraType, setCameraType] = useState<CameraType>('back');
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [capturedVideo, setCapturedVideo] = useState<string | null>(null);
  const [showButtons, setShowButtons] = useState(false);
  const [zoom, setZoom] = useState(0);
  const [isZooming, setIsZooming] = useState(false);
  const [flashMode, setFlashMode] = useState<'off' | 'on' | 'auto'>('off');

  const [screenData, setScreenData] = useState(Dimensions.get('window'));
  const [actualImageOrientation, setActualImageOrientation] = useState<
    'portrait' | 'landscape'
  >('portrait');

  const [recordingMode, setRecordingMode] = useState<'photo' | 'video'>(
    'photo',
  );
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const route = useRoute<CameraScreenRouteProp>();
  const wishlistItemId = route.params?.wishlistItemId;

  const recordingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pinchState = useRef<{
    initialDistance: number | null;
    initialZoom: number | null;
  }>({initialDistance: null, initialZoom: null});

  useEffect(() => {
    const updateLayout = (result: any) => {
      setScreenData(result.window);
    };

    const initial = Dimensions.get('window');
    setScreenData(initial);

    const subscription = Dimensions.addEventListener('change', updateLayout);

    return () => subscription?.remove();
  }, []);

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    };
  }, []);

  // 아래로 쓸어내려 닫기는 촬영 대기 화면에서만 — 녹화가 끊기거나 찍은 결과를 잃지 않게 한다
  useEffect(() => {
    navigation.setOptions({
      gestureEnabled: !isRecording && !capturedPhoto && !capturedVideo,
    });
  }, [navigation, isRecording, capturedPhoto, capturedVideo]);

  const getCameraLayout = () => {
    const width = screenData.width;
    const height = (width * 4) / 3;
    const marginTop = 0;
    return {width, height, marginTop};
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: event => {
        return event.nativeEvent.touches.length === 2;
      },
      onMoveShouldSetPanResponder: event => {
        return event.nativeEvent.touches.length === 2;
      },
      onStartShouldSetPanResponderCapture: () => false,
      onMoveShouldSetPanResponderCapture: event => {
        return event.nativeEvent.touches.length === 2;
      },
      onPanResponderGrant: event => {
        if (event.nativeEvent.touches.length === 2) {
          setIsZooming(true);
          pinchState.current.initialDistance = null;
          pinchState.current.initialZoom = null;
        }
      },
      onPanResponderMove: event => {
        const touches = event.nativeEvent.touches;

        if (touches.length === 2) {
          const touch1 = touches[0];
          const touch2 = touches[1];

          const distance = Math.sqrt(
            Math.pow(touch2.pageX - touch1.pageX, 2) +
              Math.pow(touch2.pageY - touch1.pageY, 2),
          );

          if (pinchState.current.initialDistance === null) {
            pinchState.current.initialDistance = distance;
            pinchState.current.initialZoom = zoom;
            return;
          }

          const initialZoom = pinchState.current.initialZoom;
          if (initialZoom === null) return;

          const scale = distance / pinchState.current.initialDistance;
          let newZoom = initialZoom * scale;

          // expo-camera zoom is 0-1
          newZoom = Math.max(0, Math.min(1, newZoom));
          setZoom(newZoom);
        }
      },
      onPanResponderRelease: () => {
        setIsZooming(false);
        pinchState.current.initialDistance = null;
        pinchState.current.initialZoom = null;
      },
      onPanResponderTerminate: () => {
        setIsZooming(false);
        pinchState.current.initialDistance = null;
        pinchState.current.initialZoom = null;
      },
      onShouldBlockNativeResponder: () => false,
    }),
  ).current;

  const takePhoto = async () => {
    if (camera.current == null) return;
    try {
      const photo = await camera.current.takePictureAsync({
        quality: 0.8,
        shutterSound: false,
      });
      if (!photo) return;
      setCapturedPhoto(photo.uri);

      Image.getSize(
        photo.uri,
        (width, height) => {
          const imageOrientation = width > height ? 'landscape' : 'portrait';
          setActualImageOrientation(imageOrientation);
        },
        error => {
          console.error('Image.getSize error:', error);
        },
      );

      setTimeout(() => {
        setShowButtons(true);
      }, 500);
    } catch (error) {
      console.error('Photo capture failed:', error);
    }
  };

  const startVideoRecording = async () => {
    if (camera.current == null) return;

    try {
      setIsRecording(true);
      setRecordingTime(0);

      recordingTimerRef.current = setInterval(() => {
        setRecordingTime(prev => Math.min(prev + 1, MAX_VIDEO_DURATION));
      }, 1000);

      const video = await camera.current.recordAsync({
        maxDuration: MAX_VIDEO_DURATION,
      });
      setIsRecording(false);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      if (video) {
        setCapturedVideo(video.uri);
        setTimeout(() => {
          setShowButtons(true);
        }, 500);
      }
    } catch (error) {
      console.error('Video recording failed:', error);
      setIsRecording(false);
      setRecordingTime(0);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    }
  };

  const stopVideoRecording = () => {
    if (camera.current == null) return;

    try {
      camera.current.stopRecording();
      setIsRecording(false);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    } catch (error) {
      console.error('Stop recording failed:', error);
    }
  };

  const handleCapturePress = () => {
    if (recordingMode === 'photo') {
      takePhoto();
    } else {
      if (isRecording) {
        stopVideoRecording();
      } else {
        startVideoRecording();
      }
    }
  };

  const toggleCameraType = () => {
    setCameraType(prev => (prev === 'back' ? 'front' : 'back'));
    setZoom(0);
  };

  const toggleFlashMode = () => {
    setFlashMode(prev => {
      switch (prev) {
        case 'off':
          return 'on';
        case 'on':
          return 'auto';
        case 'auto':
          return 'off';
        default:
          return 'off';
      }
    });
  };

  const handleRetake = () => {
    setCapturedPhoto(null);
    setCapturedVideo(null);
    setShowButtons(false);
    setZoom(0);
    setRecordingTime(0);
    setIsVideoPlaying(false);
    setActualImageOrientation('portrait');
  };

  const handleConfirm = () => {
    if (capturedPhoto) {
      navigation.navigate('NewPost', {photo: capturedPhoto, wishlistItemId});
    } else if (capturedVideo) {
      navigation.navigate('NewPost', {video: capturedVideo, wishlistItemId});
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!permission?.granted) {
    return (
      <View style={styles.center}>
        <AppText style={styles.message}>{t('카메라 권한이 필요해요.')}</AppText>
      </View>
    );
  }

  // Preview captured photo/video
  if (capturedPhoto || capturedVideo) {
    const cameraLayout = getCameraLayout();

    return (
      <View style={styles.container}>
        {capturedPhoto ? (
          <Image
            source={{uri: capturedPhoto}}
            style={[
              styles.previewImage,
              actualImageOrientation === 'landscape'
                ? {
                    width: cameraLayout.width,
                    height: (cameraLayout.width * 3) / 4,
                    marginTop:
                      (cameraLayout.height - (cameraLayout.width * 3) / 4) / 2,
                  }
                : {
                    width: cameraLayout.width,
                    height: cameraLayout.height,
                    marginTop: cameraLayout.marginTop,
                  },
            ]}
          />
        ) : capturedVideo ? (
          <View>
            <Video
              source={{uri: capturedVideo}}
              style={[
                styles.previewImage,
                {
                  width: cameraLayout.width,
                  height: cameraLayout.height,
                  marginTop: cameraLayout.marginTop,
                  alignSelf: 'center',
                },
              ]}
              resizeMode={ResizeMode.COVER}
              isLooping
              shouldPlay={isVideoPlaying}
              onLoad={() => {
                setIsVideoPlaying(true);
              }}
            />
            <View
              style={[
                styles.videoDuration,
                {
                  top: cameraLayout.marginTop + cameraLayout.height - 40,
                  right: 20,
                },
              ]}>
              <AppText style={styles.videoDurationText}>
                {formatTime(recordingTime)}
              </AppText>
            </View>
          </View>
        ) : null}
        {showButtons && (
          <View style={[styles.buttonBox]}>
            <TouchableOpacity onPress={handleRetake}>
              <View style={{alignItems: 'center', gap: 3}}>
                <CameraRevertIcon color={StaticColors.onMedia} />
                <AppText style={styles.bottomText}>{t('다시 찍기')}</AppText>
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleConfirm}>
              <View style={{alignItems: 'center', gap: 3}}>
                <CameraUploadIcon color={StaticColors.onMedia} />
                <AppText style={styles.bottomText}>{t('올리기')}</AppText>
              </View>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  }

  // Camera view
  const cameraLayout = getCameraLayout();

  return (
    <View style={styles.container}>
      <View style={[styles.cameraContainer]} {...panResponder.panHandlers}>
        <CameraView
          ref={camera}
          style={[
            styles.camera,
            {
              width: cameraLayout.width,
              height: cameraLayout.height,
              alignSelf: 'center',
            },
          ]}
          facing={cameraType}
          flash={flashMode}
          zoom={zoom}
          mode={recordingMode === 'video' ? 'video' : 'picture'}
        />
      </View>

      {isRecording && (
        <View
          style={[
            styles.recordingIndicator,
            {
              top: 20,
            },
          ]}>
          <View style={styles.recordingDot} />
          <AppText style={styles.recordingText}>
            REC {formatTime(recordingTime)} / {formatTime(MAX_VIDEO_DURATION)}
          </AppText>
        </View>
      )}

      {isZooming && (
        <View
          style={[
            styles.zoomIndicator,
            {
              top: cameraLayout.marginTop + cameraLayout.height / 2 - 20,
            },
          ]}>
          <AppText style={styles.zoomText}>{(zoom * 10).toFixed(1)}x</AppText>
        </View>
      )}

      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => navigation.goBack()}>
        <CameraCloseIcon color={StaticColors.onMedia} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.switchButton} onPress={toggleCameraType}>
        <CameraSwitchIcon color={StaticColors.onMedia} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.flashButton} onPress={toggleFlashMode}>
        <CameraFlashIcon color={StaticColors.onMedia} />
        {flashMode !== 'off' && (
          <View style={styles.flashModeIndicator}>
            <AppText style={styles.flashModeText}>
              {flashMode === 'auto' ? 'A' : 'O'}
            </AppText>
          </View>
        )}
      </TouchableOpacity>

      <View
        style={[
          styles.modeSelector,
          {
            top: cameraLayout.height + 10,
          },
        ]}>
        <TouchableOpacity
          style={[
            styles.modeButton,
            recordingMode === 'photo' && styles.modeButtonActive,
          ]}
          onPress={() => !isRecording && setRecordingMode('photo')}>
          <AppText
            style={[
              styles.modeText,
              recordingMode === 'photo' && styles.modeTextActive,
            ]}>
            {t('사진')}
          </AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.modeButton,
            recordingMode === 'video' && styles.modeButtonActive,
          ]}
          onPress={() => !isRecording && setRecordingMode('video')}>
          <AppText
            style={[
              styles.modeText,
              recordingMode === 'video' && styles.modeTextActive,
            ]}>
            {t('동영상')}
          </AppText>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.shutterButton, isRecording && styles.recordingButton]}
        onPress={handleCapturePress}>
        <View
          style={[
            styles.shutterInner,
            recordingMode === 'video' && styles.videoShutterInner,
            isRecording && styles.recordingInner,
          ]}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: StaticColors.mediaBackground,
  },
  message: {color: StaticColors.onMedia, fontSize: 16},

  container: {flex: 1, backgroundColor: StaticColors.mediaBackground},
  cameraContainer: {
    width: '100%',
    alignItems: 'center',
  },
  camera: {},

  recordingIndicator: {
    position: 'absolute',
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 0, 0, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: StaticColors.onMedia,
    marginRight: 8,
  },
  recordingText: {
    color: StaticColors.onMedia,
    fontSize: 12,
    fontWeight: 'bold',
  },

  zoomIndicator: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: StaticColors.scrimStrong,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  zoomText: {
    color: StaticColors.onMedia,
    fontSize: 18,
    fontWeight: 'bold',
  },

  modeSelector: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    backgroundColor: StaticColors.scrim,
    borderRadius: 25,
    padding: 4,
  },
  modeButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  modeButtonActive: {
    backgroundColor: StaticColors.onMediaMuted,
  },
  modeText: {
    color: StaticColors.onMediaMuted,
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  modeTextActive: {
    color: StaticColors.onMediaInverse,
  },

  shutterButton: {
    position: 'absolute',
    bottom: 80,
    alignSelf: 'center',
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 10,
    borderColor: StaticColors.onMedia,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordingButton: {
    borderColor: '#ff4444',
  },
  shutterInner: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'transparent',
  },
  videoShutterInner: {
    backgroundColor: '#ff4444',
  },
  recordingInner: {
    backgroundColor: '#ff4444',
    borderRadius: 8,
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    left: 20,
    padding: 10,
    borderRadius: 25,
  },

  switchButton: {
    position: 'absolute',
    top: 10,
    right: 20,
    padding: 10,
    borderRadius: 25,
  },
  flashButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    padding: 10,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  flashModeIndicator: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: StaticColors.onMedia,
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  flashModeText: {
    color: StaticColors.onMediaInverse,
    fontSize: 10,
    fontWeight: 'bold',
  },

  previewImage: {
    backgroundColor: StaticColors.mediaBackground,
    position: 'relative',
    alignSelf: 'center',
    resizeMode: 'cover',
  },
  videoDuration: {
    position: 'absolute',
    backgroundColor: StaticColors.scrimStrong,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  videoDurationText: {
    color: StaticColors.onMedia,
    fontSize: 12,
    fontWeight: 'bold',
  },
  buttonBox: {
    position: 'absolute',
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    bottom: 100,
  },
  bottomText: {
    color: StaticColors.onMedia,
    fontSize: 14,
  },
});
