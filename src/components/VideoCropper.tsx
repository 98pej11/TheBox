// components/VideoCropper.tsx
import React, {useState, useRef, useCallback} from 'react';
import {View, StyleSheet, Dimensions, TouchableOpacity, PanResponder, Animated, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import {Video, ResizeMode} from 'expo-av';
import {Colors, StaticColors} from '@/styles/colors';
import VolumeOnIcon from '@/statics/icons/NewPost/volume_on.svg';
import VolumeOffIcon from '@/statics/icons/NewPost/volume_off.svg';
import PlayIcon from '@/statics/icons/NewPost/play.svg';
import PauseIcon from '@/statics/icons/NewPost/pause.svg';
interface VideoCropperProps {
  video: string;
  onDurationChange?: (durationSeconds: number) => void;
}

const {width: screenWidth} = Dimensions.get('window');
const CONTAINER_HEIGHT = (screenWidth * 4) / 3; // 4:3 비율

export const VideoCropper: React.FC<VideoCropperProps> = ({
  video,
  onDurationChange,
}) => {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [showControls, setShowControls] = useState(true);

  // 애니메이션 값들
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const animatedValues = useRef({
    scale: new Animated.Value(1),
    translateX: new Animated.Value(0),
    translateY: new Animated.Value(0),
  }).current;

  // 제스처 관련 - ref로 관리하여 stale closure 방지
  const [, setIsGesturing] = useState(false);
  const [currentScale, setCurrentScale] = useState(1);
  const scaleUpdateTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const gesture = useRef({
    scale: 1,
    lastScale: 1,
    translateX: 0,
    translateY: 0,
    lastTranslateX: 0,
    lastTranslateY: 0,
    initialDistance: 0,
    initialScale: 1,
    initialCenter: {x: 0, y: 0},
    isGesturing: false,
    isPinching: false,
    isDragging: false,
  });

  // 컨트롤 자동 숨김 타이머
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const getDistance = useCallback((touch1: any, touch2: any) => {
    const dx = touch1.pageX - touch2.pageX;
    const dy = touch1.pageY - touch2.pageY;
    return Math.sqrt(dx * dx + dy * dy);
  }, []);

  const getCenter = useCallback((touch1: any, touch2: any) => ({
    x: (touch1.pageX + touch2.pageX) / 2,
    y: (touch1.pageY + touch2.pageY) / 2,
  }), []);

  const clampTranslate = useCallback((x: number, y: number, scale: number) => {
    const maxX = ((scale - 1) * screenWidth) / 2;
    const maxY = ((scale - 1) * CONTAINER_HEIGHT) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  }, []);

  const updateAnimatedValues = useCallback(
    (newScale: number, newX: number, newY: number) => {
      animatedValues.scale.setValue(newScale);
      animatedValues.translateX.setValue(newX);
      animatedValues.translateY.setValue(newY);

      gesture.current.scale = newScale;
      gesture.current.translateX = newX;
      gesture.current.translateY = newY;

      if (scaleUpdateTimeoutRef.current) {
        clearTimeout(scaleUpdateTimeoutRef.current);
      }
      scaleUpdateTimeoutRef.current = setTimeout(() => {
        setCurrentScale(newScale);
      }, 50);
    },
    [animatedValues],
  );

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: evt =>
        evt.nativeEvent.touches.length === 2,
      onMoveShouldSetPanResponder: (evt) =>
        gesture.current.isGesturing || evt.nativeEvent.touches.length === 2,
      onStartShouldSetPanResponderCapture: evt =>
        evt.nativeEvent.touches.length === 2,
      onMoveShouldSetPanResponderCapture: evt =>
        gesture.current.isGesturing || evt.nativeEvent.touches.length === 2,

      onPanResponderGrant: evt => {
        const touches = evt.nativeEvent.touches;

        if (touches.length === 2) {
          gesture.current.isGesturing = true;
          gesture.current.isPinching = true;
          gesture.current.isDragging = false;
          setIsGesturing(true);

          gesture.current.initialDistance = getDistance(touches[0], touches[1]);
          gesture.current.initialScale = gesture.current.lastScale;
          gesture.current.initialCenter = getCenter(touches[0], touches[1]);
        } else if (touches.length === 1 && gesture.current.lastScale > 1) {
          gesture.current.isGesturing = true;
          gesture.current.isDragging = true;
          gesture.current.isPinching = false;
          setIsGesturing(true);
        }
      },

      onPanResponderMove: (evt, gestureState_) => {
        const touches = evt.nativeEvent.touches;

        if (touches.length === 2 && gesture.current.isPinching) {
          evt.preventDefault?.();

          const distance = getDistance(touches[0], touches[1]);
          const center = getCenter(touches[0], touches[1]);

          const scaleRatio = distance / gesture.current.initialDistance;
          const newScale = Math.max(
            1.0,
            Math.min(3.0, gesture.current.initialScale * scaleRatio),
          );

          const centerDeltaX =
            (center.x - gesture.current.initialCenter.x) * 0.6;
          const centerDeltaY =
            (center.y - gesture.current.initialCenter.y) * 0.6;

          const newTranslateX = gesture.current.lastTranslateX + centerDeltaX;
          const newTranslateY = gesture.current.lastTranslateY + centerDeltaY;

          const clamped = clampTranslate(newTranslateX, newTranslateY, newScale);
          updateAnimatedValues(newScale, clamped.x, clamped.y);
        } else if (touches.length === 1 && gesture.current.isDragging) {
          const newTranslateX =
            gesture.current.lastTranslateX + gestureState_.dx;
          const newTranslateY =
            gesture.current.lastTranslateY + gestureState_.dy;

          const clamped = clampTranslate(
            newTranslateX,
            newTranslateY,
            gesture.current.lastScale,
          );
          updateAnimatedValues(gesture.current.lastScale, clamped.x, clamped.y);
        }
      },

      onPanResponderRelease: () => {
        if (gesture.current.isGesturing) {
          gesture.current.lastScale = gesture.current.scale;
          gesture.current.lastTranslateX = gesture.current.translateX;
          gesture.current.lastTranslateY = gesture.current.translateY;

          gesture.current.isGesturing = false;
          gesture.current.isPinching = false;
          gesture.current.isDragging = false;

          setCurrentScale(gesture.current.scale);
          setIsGesturing(false);
        }
      },

      onPanResponderTerminate: () => {
        if (gesture.current.isGesturing) {
          gesture.current.lastScale = gesture.current.scale;
          gesture.current.lastTranslateX = gesture.current.translateX;
          gesture.current.lastTranslateY = gesture.current.translateY;

          gesture.current.isGesturing = false;
          gesture.current.isPinching = false;
          gesture.current.isDragging = false;

          setCurrentScale(gesture.current.scale);
          setIsGesturing(false);
        }
      },

      onShouldBlockNativeResponder: () => gesture.current.isGesturing,
    }),
  ).current;

  // 시간 포맷팅 함수
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  };

  // 컨트롤 표시/숨김
  const showControlsTemporarily = () => {
    setShowControls(true);

    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }

    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3000);
  };

  // 화면 터치 핸들러
  const handleScreenPress = () => {
    if (showControls) {
      setShowControls(false);
    } else {
      showControlsTemporarily();
    }
  };

  // 재생/일시정지 토글
  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
    if (!isPlaying) {
      showControlsTemporarily();
    }
  };

  // 볼륨 토글
  const toggleVolume = () => {
    setVolume(volume > 0 ? 0 : 1);
  };

  // 진행바 터치 핸들러
  const handleProgressBarPress = (evt: any) => {
    const x = evt.nativeEvent.locationX;
    const progressBarWidth = screenWidth - 120;
    const newTime = (x / progressBarWidth) * duration;
    videoRef.current?.setPositionAsync(newTime * 1000);
  };

  const videoRef = useRef<Video>(null);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.videoContainer}
        activeOpacity={1}
        onPress={handleScreenPress}
        {...panResponder.panHandlers}>
        <Animated.View
          style={[
            styles.videoWrapper,
            {
              transform: [
                {translateX: animatedValues.translateX},
                {translateY: animatedValues.translateY},
                {scale: animatedValues.scale},
              ],
            },
          ]}>
          <Video
            ref={videoRef}
            source={{uri: video}}
            style={styles.video}
            resizeMode={ResizeMode.COVER}
            isLooping={false}
            shouldPlay={isPlaying}
            volume={volume}
            onPlaybackStatusUpdate={(status) => {
              if (status.isLoaded) {
                if (status.durationMillis) {
                  setDuration(status.durationMillis / 1000);
                  onDurationChange?.(status.durationMillis / 1000);
                }
                setCurrentTime((status.positionMillis || 0) / 1000);
                if (status.didJustFinish) {
                  setIsPlaying(false);
                }
              }
            }}
            onLoad={() => showControlsTemporarily()}
          />
        </Animated.View>

        {/* 줌 레벨 표시 */}
        {currentScale > 1.05 && (
          <View style={styles.scaleIndicator}>
            <AppText style={styles.scaleText}>{currentScale.toFixed(1)}x</AppText>
          </View>
        )}

        {/* 비디오 컨트롤 오버레이 */}
        {showControls && (
          <Animated.View
            style={[
              styles.controlsOverlay,
              {
                opacity: fadeAnim,
              },
            ]}>
            {/* 중앙 재생/일시정지 버튼 */}
            <TouchableOpacity onPress={togglePlayPause}>
              {isPlaying ? (
                <PauseIcon width={30} height={30} color={StaticColors.onMedia} />
              ) : (
                <PlayIcon width={30} height={30} color={StaticColors.onMedia} />
              )}
            </TouchableOpacity>

            {/* 하단 컨트롤바 */}
            <View style={styles.bottomControls}>
              <AppText style={styles.timeText}>{formatTime(currentTime)}</AppText>

              {/* 진행바 */}
              <TouchableOpacity
                style={styles.progressBarContainer}
                onPress={handleProgressBarPress}>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      {backgroundColor: theme.brand},
                      {
                        width:
                          duration > 0
                            ? `${(currentTime / duration) * 100}%`
                            : '0%',
                      },
                    ]}
                  />
                </View>
              </TouchableOpacity>

              <AppText style={styles.timeText}>{formatTime(duration)}</AppText>

              {/* 볼륨 버튼 */}
              <TouchableOpacity
                style={styles.volumeButton}
                onPress={toggleVolume}>
                <AppText style={styles.volumeText}>
                  {volume > 0 ? <VolumeOnIcon color={StaticColors.onMedia} /> : <VolumeOffIcon color={StaticColors.onMedia} />}
                </AppText>
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}
      </TouchableOpacity>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: screenWidth,
    backgroundColor: StaticColors.mediaBackground,
    marginHorizontal: -16, // NewPost의 padding 상쇄
  },
  videoContainer: {
    width: screenWidth,
    height: CONTAINER_HEIGHT,
    backgroundColor: StaticColors.mediaBackground,
    position: 'relative',
    overflow: 'hidden',
  },
  videoWrapper: {
    width: '100%',
    height: '100%',
  },
  video: {
    width: '100%',
    height: '100%',
  },

  // 제스처 관련
  scaleIndicator: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: StaticColors.scrimStrong,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  scaleText: {
    color: StaticColors.onMedia,
    fontSize: 14,
    fontWeight: 'bold',
  },

  // 컨트롤 오버레이
  controlsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: StaticColors.scrimLight,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // 하단 컨트롤
  bottomControls: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: StaticColors.scrimLight,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 25,
  },
  timeText: {
    color: StaticColors.onMedia,
    fontSize: 12,
    fontWeight: 'bold',
    minWidth: 40,
  },

  // 진행바
  progressBarContainer: {
    flex: 1,
    marginHorizontal: 15,
  },
  progressBar: {
    height: 4,
    backgroundColor: StaticColors.onMediaFaint,
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },

  // 볼륨 버튼
  volumeButton: {
    marginLeft: 10,
  },
  volumeText: {
    fontSize: 16,
  },

});
