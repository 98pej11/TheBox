import * as Location from 'expo-location';
import type {LocationGeocodedAddress} from 'expo-location';
import {Alert, Linking} from 'react-native';
import {KAKAO_REST_API_KEY} from '@/apis/apiEndpoints';

// iOS는 name에 "테헤란로 123"처럼 street가 이미 포함돼 와서 단어 단위로 중복 제거
export const formatGeocodedAddress = (addr?: LocationGeocodedAddress) =>
  [
    ...new Set(
      [addr?.district, addr?.street, addr?.name]
        .filter(Boolean)
        .join(' ')
        .split(/\s+/)
        .filter(Boolean),
    ),
  ].join(' ');

// 좌표 → 주소 이름. 카카오(국내, 기기 언어/OS 무관하게 같은 한국어 형식) → 기기 역지오코딩(해외) → 좌표 문자열.
// '현재 위치' 같은 고정 문구는 서버가 장소를 이름으로 묶을 때 서로 다른 곳이 섞이므로 절대 저장하지 않는다.
export const getAddressName = async (
  latitude: number,
  longitude: number,
): Promise<string> => {
  // 네트워크가 응답 없이 멈추면 로딩이 끝나지 않으므로 5초 뒤 포기하고 다음 단계로
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(
      `https://dapi.kakao.com/v2/local/geo/coord2address.json?x=${longitude}&y=${latitude}`,
      {
        headers: {Authorization: `KakaoAK ${KAKAO_REST_API_KEY}`},
        signal: controller.signal,
      },
    );
    const doc = (await res.json()).documents?.[0];
    const name = doc?.road_address?.address_name || doc?.address?.address_name;
    if (name) return name;
  } catch {
  } finally {
    clearTimeout(timer);
  }
  try {
    const [addr] = await Location.reverseGeocodeAsync({latitude, longitude});
    const name = formatGeocodedAddress(addr);
    if (name) return name;
  } catch {}
  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
};

export const alertLocationPermission = () =>
  Alert.alert('위치 권한이 필요합니다', '설정에서 위치 접근을 허용해주세요', [
    {text: '취소', style: 'cancel'},
    {text: '설정 열기', onPress: () => Linking.openSettings()},
  ]);
