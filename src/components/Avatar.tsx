import React, {useEffect, useState} from 'react';
import {View, Image, StyleProp, ViewStyle, useColorScheme} from 'react-native';
import {Colors} from '@/styles/colors';
import Svg, {Circle, Ellipse, G} from 'react-native-svg';

interface AvatarProps {
  uri?: string | null;
  size: number;
  style?: StyleProp<ViewStyle>;
  blurRadius?: number;
}

// 프로필 사진이 없거나 로딩에 실패하면 기본 실루엣(머리+어깨)을 보여준다
export function Avatar({uri, size, style, blurRadius}: AvatarProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [uri]);

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          overflow: 'hidden',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: theme.inputBackground,
        },
        style,
      ]}>
      {uri && !failed ? (
        <Image
          source={{uri}}
          style={{width: size, height: size}}
          blurRadius={blurRadius}
          onError={() => setFailed(true)}
        />
      ) : (
        // 어깨는 아래쪽이 원형 테두리에 잘려 상반신처럼 보인다.
        // 도형이 겹치는 부분이 진해지지 않도록 투명도는 그룹에 한 번만 준다
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <G opacity={0.45} fill={theme.textSecondary}>
            <Circle cx={50} cy={43} r={18} />
            <Ellipse cx={50} cy={106} rx={40} ry={46} />
          </G>
        </Svg>
      )}
    </View>
  );
}
