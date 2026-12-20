import React, {
  useRef,
  useState,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from 'react';
import {View, StyleSheet, Dimensions, PanResponder, Animated, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import {manipulateAsync, SaveFormat} from 'expo-image-manipulator';
import {Colors, StaticColors} from '@/styles/colors';
import {toFileUri} from '@/utils/fileUtils';
import {t} from '@/i18n';

interface ImageCropperProps {
  photo?: string;
  imageOrientation?: 'portrait' | 'landscape';
  onGestureStart?: () => void;
  onGestureEnd?: () => void;
}

// NewPost가 업로드 직전 사용자가 맞춘 크롭 결과를 뽑아쓰기 위한 핸들
export interface ImageCropperHandle {
  // 크롭 성공 시 결과 파일 uri, 실패/측정불가 시 null (호출부가 원본으로 폴백)
  getCroppedImageAsync: () => Promise<string | null>;
}

export const ImageCropper = forwardRef<ImageCropperHandle, ImageCropperProps>(
  ({photo, imageOrientation = 'portrait', onGestureStart, onGestureEnd}, ref) => {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  // Animated Values - 완전히 안정적으로 관리
  const animatedValues = useRef({
    scale: new Animated.Value(1),
    translateX: new Animated.Value(0),
    translateY: new Animated.Value(0),
  }).current;

  // 현재 상태값들 (표시용) - 최소한으로만 업데이트
  const [currentScale, setCurrentScale] = useState(1);
  const scaleUpdateTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // 원본 이미지 실제 픽셀 크기 — onLoad에서 채움 (크롭 좌표 계산에 필요)
  const imageNaturalSize = useRef<{width: number; height: number} | null>(null);

  // 제스처 상태 관리 - 모든 상태를 하나의 객체로 통합
  const gesture = useRef({
    // 스케일 관련
    scale: 1,
    lastScale: 1,

    // 이동 관련
    translateX: 0,
    translateY: 0,
    lastTranslateX: 0,
    lastTranslateY: 0,

    // 핀치 제스처 관련
    initialDistance: 0,
    initialScale: 1,
    center: {x: 0, y: 0},
    initialCenter: {x: 0, y: 0},

    // 상태 플래그
    isGesturing: false,
    isPinching: false,
    isDragging: false,
  });

  // 컨테이너 크기 계산
  const getContainerDimensions = useCallback(() => {
    const screenWidth = Dimensions.get('window').width - 32;

    if (imageOrientation === 'landscape') {
      return {
        width: screenWidth,
        height: (screenWidth * 3) / 4,
      };
    } else {
      return {
        width: screenWidth,
        height: (screenWidth * 4) / 3,
      };
    }
  }, [imageOrientation]);

  // 두 터치 포인트 간의 거리 계산
  const getDistance = useCallback((touch1: any, touch2: any) => {
    const dx = touch1.pageX - touch2.pageX;
    const dy = touch1.pageY - touch2.pageY;
    return Math.sqrt(dx * dx + dy * dy);
  }, []);

  // 두 터치 포인트의 중심점 계산
  const getCenter = useCallback((touch1: any, touch2: any) => {
    return {
      x: (touch1.pageX + touch2.pageX) / 2,
      y: (touch1.pageY + touch2.pageY) / 2,
    };
  }, []);

  // 이동 제한 계산 및 적용
  const clampTranslate = useCallback(
    (x: number, y: number, currentScale: number) => {
      const container = getContainerDimensions();
      const maxX = ((currentScale - 1) * container.width) / 2;
      const maxY = ((currentScale - 1) * container.height) / 2;

      return {
        x: Math.max(-maxX, Math.min(maxX, x)),
        y: Math.max(-maxY, Math.min(maxY, y)),
      };
    },
    [getContainerDimensions],
  );

  // 애니메이션 값 업데이트 (리렌더링 최소화)
  const updateAnimatedValues = useCallback(
    (newScale: number, newX: number, newY: number) => {
      // 애니메이션 값만 직접 업데이트 (리렌더링 없음)
      animatedValues.scale.setValue(newScale);
      animatedValues.translateX.setValue(newX);
      animatedValues.translateY.setValue(newY);

      // 내부 상태 업데이트
      gesture.current.scale = newScale;
      gesture.current.translateX = newX;
      gesture.current.translateY = newY;

      // UI 업데이트는 쓰로틀링으로 최소화
      if (scaleUpdateTimeoutRef.current) {
        clearTimeout(scaleUpdateTimeoutRef.current);
      }
      scaleUpdateTimeoutRef.current = setTimeout(() => {
        setCurrentScale(newScale);
      }, 50); // 50ms 쓰로틀링
    },
    [animatedValues],
  );

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: evt => {
        // 2개 터치일 때는 무조건 캡처하여 외부 스크롤 차단
        return evt.nativeEvent.touches.length === 2;
      },
      onMoveShouldSetPanResponderCapture: evt => {
        // 제스처 중이거나 2개 터치일 때 캡처
        return (
          gesture.current.isGesturing || evt.nativeEvent.touches.length === 2
        );
      },
      onPanResponderGrant: evt => {
        const touches = evt.nativeEvent.touches;

        if (touches.length === 2) {
          // 핀치 제스처 시작
          gesture.current.isGesturing = true;
          gesture.current.isPinching = true;
          gesture.current.isDragging = false;
          onGestureStart?.();

          // 초기값 설정
          gesture.current.initialDistance = getDistance(touches[0], touches[1]);
          gesture.current.initialScale = gesture.current.lastScale;
          gesture.current.initialCenter = getCenter(touches[0], touches[1]);
          gesture.current.center = {...gesture.current.initialCenter};
        } else if (touches.length === 1 && gesture.current.lastScale > 1) {
          // 단일 터치 시작 (줌된 상태에서만)
          gesture.current.isGesturing = true;
          gesture.current.isDragging = true;
          gesture.current.isPinching = false;
          onGestureStart?.();
        }
      },

      onPanResponderMove: (evt, gestureState) => {
        const touches = evt.nativeEvent.touches;

        if (touches.length === 2 && gesture.current.isPinching) {
          // 외부 스크롤 완전 차단
          evt.preventDefault?.();

          // 핀치 줌 + 동시 이동 처리
          const distance = getDistance(touches[0], touches[1]);
          const center = getCenter(touches[0], touches[1]);

          // 스케일 계산 (더 부드럽게)
          const scaleRatio = distance / gesture.current.initialDistance;
          const newScale = Math.max(
            1.0,
            Math.min(3.0, gesture.current.initialScale * scaleRatio),
          );

          // 중심점 이동 계산 (더 안정적으로)
          const centerDeltaX =
            (center.x - gesture.current.initialCenter.x) * 0.6;
          const centerDeltaY =
            (center.y - gesture.current.initialCenter.y) * 0.6;

          // 부드러운 이동 계산
          const newTranslateX = gesture.current.lastTranslateX + centerDeltaX;
          const newTranslateY = gesture.current.lastTranslateY + centerDeltaY;

          // 경계 제한 적용
          const clamped = clampTranslate(
            newTranslateX,
            newTranslateY,
            newScale,
          );

          // 애니메이션 값 업데이트
          updateAnimatedValues(newScale, clamped.x, clamped.y);
        } else if (touches.length === 1 && gesture.current.isDragging) {
          // 단일 터치 드래그
          const newTranslateX =
            gesture.current.lastTranslateX + gestureState.dx;
          const newTranslateY =
            gesture.current.lastTranslateY + gestureState.dy;

          // 경계 제한 적용
          const clamped = clampTranslate(
            newTranslateX,
            newTranslateY,
            gesture.current.lastScale,
          );

          // 이동만 업데이트
          updateAnimatedValues(gesture.current.lastScale, clamped.x, clamped.y);
        }
      },

      onPanResponderRelease: () => {
        if (gesture.current.isGesturing) {
          // 현재 상태를 마지막 상태로 저장
          gesture.current.lastScale = gesture.current.scale;
          gesture.current.lastTranslateX = gesture.current.translateX;
          gesture.current.lastTranslateY = gesture.current.translateY;

          // 제스처 상태 리셋
          gesture.current.isGesturing = false;
          gesture.current.isPinching = false;
          gesture.current.isDragging = false;

          // 최종 스케일 값 업데이트
          setCurrentScale(gesture.current.scale);

          onGestureEnd?.();
        }
      },

      onPanResponderTerminate: () => {
        if (gesture.current.isGesturing) {
          // 현재 상태를 마지막 상태로 저장
          gesture.current.lastScale = gesture.current.scale;
          gesture.current.lastTranslateX = gesture.current.translateX;
          gesture.current.lastTranslateY = gesture.current.translateY;

          // 제스처 상태 리셋
          gesture.current.isGesturing = false;
          gesture.current.isPinching = false;
          gesture.current.isDragging = false;

          // 최종 스케일 값 업데이트
          setCurrentScale(gesture.current.scale);

          onGestureEnd?.();
        }
      },

      // 제스처 중일 때 네이티브 응답 완전 차단
      onShouldBlockNativeResponder: () => {
        return gesture.current.isGesturing;
      },
    }),
  ).current;

  // 화면에 보이는 크롭 창(컨테이너 뷰포트)을 원본 이미지 픽셀 좌표로 역산해
  // 그 영역만 잘라낸 새 이미지를 만든다. resizeMode="cover" 기준.
  const getCroppedImageAsync = useCallback(async (): Promise<string | null> => {
    try {
      if (!photo) return null;
      const nat = imageNaturalSize.current;
      if (!nat || !nat.width || !nat.height) return null; // 크기 못 재면 원본 사용

      const container = getContainerDimensions();
      const cw = container.width;
      const ch = container.height;
      const iw = nat.width;
      const ih = nat.height;

      const S = gesture.current.scale || 1;
      const tx = gesture.current.translateX || 0;
      const ty = gesture.current.translateY || 0;

      // cover: 컨테이너를 덮도록 이미지를 키운 배율. 여기에 사용자 줌 S를 곱한 게 총 배율.
      const coverScale = Math.max(cw / iw, ch / ih);
      const totalScale = coverScale * S;

      let cropW = cw / totalScale;
      let cropH = ch / totalScale;
      // 이미지 중심 기준으로, 사용자가 이동(tx,ty)한 만큼 크롭 원점을 옮긴다
      let originX = iw / 2 - cropW / 2 - tx / totalScale;
      let originY = ih / 2 - cropH / 2 - ty / totalScale;

      // 경계 클램프 (원본 밖으로 나가지 않게)
      cropW = Math.min(cropW, iw);
      cropH = Math.min(cropH, ih);
      originX = Math.max(0, Math.min(originX, iw - cropW));
      originY = Math.max(0, Math.min(originY, ih - cropH));

      const result = await manipulateAsync(
        toFileUri(photo),
        [
          {
            crop: {
              originX: Math.round(originX),
              originY: Math.round(originY),
              width: Math.round(cropW),
              height: Math.round(cropH),
            },
          },
        ],
        {compress: 0.9, format: SaveFormat.JPEG},
      );
      return result.uri;
    } catch (e) {
      console.error('크롭 실패, 원본 사용:', e);
      return null;
    }
  }, [photo, getContainerDimensions]);

  useImperativeHandle(ref, () => ({getCroppedImageAsync}), [getCroppedImageAsync]);

  // 훅은 모두 위에서 부른 뒤에 분기한다 (조기 return이 훅 순서를 바꾸면 크래시)
  if (!photo) {
    return (
      <View style={styles.cropContainer}>
        <View style={[styles.imageContainer, {backgroundColor: theme.background}]}>
          <AppText style={[styles.errorText, {color: theme.textSecondary}]}>{t('이미지가 없습니다.')}</AppText>
        </View>
      </View>
    );
  }

  const containerStyle = getContainerDimensions();

  return (
    <View style={styles.cropContainer}>
      <View
        style={[
          styles.imageContainer,
          containerStyle,
          {backgroundColor: theme.background},
          imageOrientation === 'landscape' && [
            styles.landscapeContainer,
            {borderColor: theme.brand},
          ],
        ]}
        {...panResponder.panHandlers}>
        <Animated.Image
          source={{uri: toFileUri(photo)}}
          onLoad={e => {
            const src = e.nativeEvent?.source;
            if (src?.width && src?.height) {
              imageNaturalSize.current = {
                width: src.width,
                height: src.height,
              };
            }
          }}
          style={[
            {
              width: '100%',
              height: '100%',
            },
            {
              transform: [
                {translateX: animatedValues.translateX},
                {translateY: animatedValues.translateY},
                {scale: animatedValues.scale},
              ],
            },
          ]}
          resizeMode="cover"
        />
      </View>

      {/* 줌 레벨 표시 */}
      {currentScale > 1.05 && (
        <View style={styles.zoomIndicator}>
          <AppText style={styles.zoomText}>{currentScale.toFixed(1)}x</AppText>
        </View>
      )}
    </View>
  );
  },
);

const styles = StyleSheet.create({
  cropContainer: {
    // borderRadius: 8,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  imageContainer: {
    alignSelf: 'center',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  landscapeContainer: {
  },
  zoomIndicator: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: StaticColors.scrimStrong,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    shadowColor: StaticColors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  zoomText: {
    color: StaticColors.onMedia,
    fontSize: 13,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
  },
});
