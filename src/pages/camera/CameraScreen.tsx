import React, {useRef, useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
  Dimensions,
  PanResponder,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useCameraFormat,
} from 'react-native-vision-camera';
import Video from 'react-native-video';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import CameraSwitchIcon from '@/statics/icons/Camera/camera_switch.svg';
import CameraCloseIcon from '@/statics/icons/Camera/camera_close.svg';
import CameraUploadIcon from '@/statics/icons/Camera/camera_upload.svg';
import CameraRevertIcon from '@/statics/icons/Camera/camera_revert.svg';
import CameraFlashIcon from '@/statics/icons/Camera/camera_flash.svg';

export default function CameraScreen() {
  const [cameraType, setCameraType] = useState<'front' | 'back'>('back');
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [capturedVideo, setCapturedVideo] = useState<string | null>(null);
  const [showButtons, setShowButtons] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [isZooming, setIsZooming] = useState(false);
  const [flashMode, setFlashMode] = useState<'off' | 'on' | 'auto'>('off');

  // 화면 방향 감지
  const [screenData, setScreenData] = useState(Dimensions.get('window'));
  const [isLandscape, setIsLandscape] = useState(false);
  const [actualImageOrientation, setActualImageOrientation] = useState<
    'portrait' | 'landscape'
  >('portrait');

  // 동영상 관련 상태
  const [recordingMode, setRecordingMode] = useState<'photo' | 'video'>(
    'photo',
  );
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  const camera = useRef<Camera>(null);
  const device = useCameraDevice(cameraType);
  const {hasPermission, requestPermission} = useCameraPermission();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  // 녹화 타이머를 위한 ref
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // 핀치 줌을 위한 ref들
  const pinchState = useRef<{
    initialDistance: number | null;
    initialZoom: number | null;
  }>({initialDistance: null, initialZoom: null});

  useEffect(() => {
    const updateLayout = (result: any) => {
      const {width, height} = result.window;
      setScreenData(result.window);
      const newIsLandscape = width > height;
      setIsLandscape(newIsLandscape);
    };

    const initial = Dimensions.get('window');
    setScreenData(initial);
    const initialIsLandscape = initial.width > initial.height;
    setIsLandscape(initialIsLandscape);

    const subscription = Dimensions.addEventListener('change', updateLayout);

    return () => subscription?.remove();
  }, [isLandscape]);

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission]);

  // 녹화 시간 정리
  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    };
  }, []);

  // 카메라 크기 및 위치 계산
  const getCameraLayout = () => {
    const width = screenData.width;
    const height = (width * 4) / 3;
    const marginTop = 0;
    return {width, height, marginTop};
  };

  // 핀치 제스처 처리를 위한 PanResponder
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

          const minZoom = 1;
          const maxZoom = device?.neutralZoom
            ? Math.min(device.neutralZoom * 4, 10)
            : 5;

          newZoom = Math.max(minZoom, Math.min(maxZoom, newZoom));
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
      const photo = await camera.current.takePhoto({
        flash: flashMode,
      });
      setCapturedPhoto(photo.path);

      Image.getSize(
        `file://${photo.path}`,
        (width, height) => {
          const imageOrientation = width > height ? 'landscape' : 'portrait';
          setActualImageOrientation(imageOrientation);
        },
        error => {
          console.error('Image.getSize 실패:', error);
        },
      );

      setTimeout(() => {
        setShowButtons(true);
      }, 500);
    } catch (error) {
      console.error('📸 사진 촬영 실패:', error);
    }
  };

  const startVideoRecording = async () => {
    if (camera.current == null) return;

    try {
      setIsRecording(true);
      setRecordingTime(0);

      recordingTimerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

      await camera.current.startRecording({
        flash: flashMode === 'auto' ? 'on' : flashMode,
        onRecordingFinished: video => {
          setCapturedVideo(video.path);
          setTimeout(() => {
            setShowButtons(true);
          }, 500);
        },
        onRecordingError: error => {
          console.error('🎥 동영상 녹화 실패:', error);
          setIsRecording(false);
          setRecordingTime(0);
          if (recordingTimerRef.current) {
            clearInterval(recordingTimerRef.current);
          }
        },
      });
    } catch (error) {
      console.error('🎥 동영상 녹화 시작 실패:', error);
      setIsRecording(false);
    }
  };

  const stopVideoRecording = async () => {
    if (camera.current == null) return;

    try {
      await camera.current.stopRecording();
      setIsRecording(false);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    } catch (error) {
      console.error('🎥 동영상 녹화 중지 실패:', error);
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
    setZoom(1);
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
    setZoom(1);
    setRecordingTime(0);
    setIsVideoPlaying(false);
    setActualImageOrientation('portrait');
  };

  const handleConfirm = () => {
    const mediaPath = capturedPhoto || capturedVideo;
    if (mediaPath) {
      if (capturedPhoto) {
        navigation.navigate('NewPost', {photo: capturedPhoto});
      } else if (capturedVideo) {
        navigation.navigate('NewPost', {video: capturedVideo});
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  };

  if (!hasPermission) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>📷 카메라 권한이 필요합니다.</Text>
      </View>
    );
  }

  if (device == null) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>📷 카메라를 찾는 중입니다...</Text>
      </View>
    );
  }

  // 사진/동영상이 찍힌 상태
  if (capturedPhoto || capturedVideo) {
    const cameraLayout = getCameraLayout();

    return (
      <View style={styles.container}>
        {/* 미리보기 */}
        {capturedPhoto ? (
          <Image
            source={{uri: `file://${capturedPhoto}`}}
            style={[
              styles.previewImage,
              actualImageOrientation === 'landscape'
                ? {
                    // 실제 가로 이미지일 때: 3:4 비율 컨테이너
                    width: cameraLayout.width,
                    height: (cameraLayout.width * 3) / 4,
                    marginTop:
                      (cameraLayout.height - (cameraLayout.width * 3) / 4) / 2,
                  }
                : {
                    // 실제 세로 이미지일 때: 4:3 비율 컨테이너
                    width: cameraLayout.width,
                    height: cameraLayout.height,
                    marginTop: cameraLayout.marginTop,
                  },
            ]}
          />
        ) : capturedVideo ? (
          <View>
            <Video
              source={{uri: `file://${capturedVideo}`}}
              style={[
                styles.previewImage,
                {
                  width: cameraLayout.width,
                  height: cameraLayout.height,
                  marginTop: cameraLayout.marginTop,
                  alignSelf: 'center',
                },
              ]}
              resizeMode="cover"
              repeat={true}
              muted={false}
              paused={!isVideoPlaying}
              onLoad={() => {
                setIsVideoPlaying(true);
              }}
              onError={error => {
                console.error('Video error:', error);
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
              <Text style={styles.videoDurationText}>
                {formatTime(recordingTime)}
              </Text>
            </View>
          </View>
        ) : null}
        {showButtons && (
          <View style={[styles.buttonBox]}>
            <TouchableOpacity onPress={handleRetake}>
              <View style={{alignItems: 'center', gap: 3}}>
                <CameraRevertIcon color="#fff" />
                <Text style={styles.bottomText}>retake</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleConfirm}>
              <View style={{alignItems: 'center', gap: 3}}>
                <CameraUploadIcon color="#fff" />
                <Text style={styles.bottomText}>upload</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  }

  // 카메라 화면
  const cameraLayout = getCameraLayout();

  return (
    <View style={styles.container}>
      <View style={[styles.cameraContainer]} {...panResponder.panHandlers}>
        <Camera
          ref={camera}
          style={[
            styles.camera,
            {
              width: cameraLayout.width,
              height: cameraLayout.height,
              alignSelf: 'center',
            },
          ]}
          device={device}
          isActive={true}
          photo={recordingMode === 'photo'}
          video={recordingMode === 'video'}
          zoom={zoom}
        />
      </View>

      {/* 녹화 중 표시 */}
      {isRecording && (
        <View
          style={[
            styles.recordingIndicator,
            {
              top: 20,
            },
          ]}>
          <View style={styles.recordingDot} />
          <Text style={styles.recordingText}>
            REC {formatTime(recordingTime)}
          </Text>
        </View>
      )}

      {/* 줌 표시 */}
      {isZooming && (
        <View
          style={[
            styles.zoomIndicator,
            {
              top: cameraLayout.marginTop + cameraLayout.height / 2 - 20,
            },
          ]}>
          <Text style={styles.zoomText}>{zoom.toFixed(1)}x</Text>
        </View>
      )}

      {/* 상단 X 버튼 */}
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => navigation.goBack()}>
        <CameraCloseIcon color="#fff" />
      </TouchableOpacity>

      {/* 카메라 전환 버튼 */}
      <TouchableOpacity style={styles.switchButton} onPress={toggleCameraType}>
        <CameraSwitchIcon color="#fff" />
      </TouchableOpacity>

      {/* 플래시 버튼 */}
      <TouchableOpacity style={styles.flashButton} onPress={toggleFlashMode}>
        <CameraFlashIcon color="#fff" />
        {flashMode !== 'off' && (
          <View style={styles.flashModeIndicator}>
            <Text style={styles.flashModeText}>
              {flashMode === 'auto' ? 'A' : 'O'}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      {/* 모드 전환 버튼 (사진/동영상) */}
      <View
        style={[
          styles.modeSelector,
          {
            top: cameraLayout.height + 10, // 카메라 아래 10px
          },
        ]}>
        <TouchableOpacity
          style={[
            styles.modeButton,
            recordingMode === 'photo' && styles.modeButtonActive,
          ]}
          onPress={() => !isRecording && setRecordingMode('photo')}>
          <Text
            style={[
              styles.modeText,
              recordingMode === 'photo' && styles.modeTextActive,
            ]}>
            PHOTO
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.modeButton,
            recordingMode === 'video' && styles.modeButtonActive,
          ]}
          onPress={() => !isRecording && setRecordingMode('video')}>
          <Text
            style={[
              styles.modeText,
              recordingMode === 'video' && styles.modeTextActive,
            ]}>
            VIDEO
          </Text>
        </TouchableOpacity>
      </View>

      {/* 셔터/녹화 버튼 */}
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
    backgroundColor: 'black',
  },
  message: {color: 'white', fontSize: 16},

  container: {flex: 1, backgroundColor: 'black'},
  cameraContainer: {
    width: '100%',
    alignItems: 'center',
  },
  camera: {
    // 동적으로 스타일이 적용됨
  },

  // 녹화 중 표시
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
    backgroundColor: 'white',
    marginRight: 8,
  },
  recordingText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },

  zoomIndicator: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  zoomText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },

  // 모드 선택기
  modeSelector: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 25,
    padding: 4,
  },
  modeButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  modeButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  modeText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    fontWeight: 'bold',
  },
  modeTextActive: {
    color: 'black',
  },

  // 셔터/녹화 버튼
  shutterButton: {
    position: 'absolute',
    bottom: 80,
    alignSelf: 'center',
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 10,
    borderColor: '#fff',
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
    borderRadius: 8, // 사각형 모양으로 변경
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
    top: 60, // switchButton 아래 60px
    right: 20,
    padding: 10,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  flashIconText: {
    color: 'white',
    fontSize: 20,
  },
  flashModeIndicator: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: 'white',
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  flashModeText: {
    color: 'black',
    fontSize: 10,
    fontWeight: 'bold',
  },

  // 미리보기
  previewImage: {
    backgroundColor: '#000',
    position: 'relative',
    alignSelf: 'center',
    resizeMode: 'cover',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  playButton: {
    position: 'absolute',
    left: '50%',
    transform: [{translateX: -25}],
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButtonText: {
    fontSize: 20,
  },
  videoDuration: {
    position: 'absolute',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  videoDurationText: {
    color: 'white',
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
    color: 'white',
    fontSize: 14,
  },
});
