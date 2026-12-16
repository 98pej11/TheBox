import * as Location from 'expo-location';
import type {LocationGeocodedAddress} from 'expo-location';
import {Alert, Linking} from 'react-native';
import {t} from '@/i18n';

// iOS는 name에 "테헤란로 123"처럼 street가 이미 포함돼 와서, 뒤 항목에 통째로 들어 있는 앞 항목은 뺀다.
// 단어 단위로 지우면 "1길 1"처럼 원래 같은 단어가 반복되는 주소가 깨지므로 항목 단위로 비교한다.
export const formatGeocodedAddress = (addr?: LocationGeocodedAddress) => {
  const parts = [addr?.district, addr?.street, addr?.name]
    .map(part => part?.trim())
    .filter((part): part is string => !!part);
  return parts
    .filter((part, i) =>
      parts.slice(i + 1).every(next => !` ${next} `.includes(` ${part} `)),
    )
    .join(' ');
};

// 좌표 → 주소 이름. 기기 역지오코딩(기기 언어) → 좌표 문자열.
// '현재 위치' 같은 고정 문구는 서버가 장소를 이름으로 묶을 때 서로 다른 곳이 섞이므로 절대 저장하지 않는다.
export const getAddressName = async (
  latitude: number,
  longitude: number,
): Promise<string> => {
  try {
    const [addr] = await Location.reverseGeocodeAsync({latitude, longitude});
    const name = formatGeocodedAddress(addr);
    if (name) {
      return name;
    }
  } catch {}
  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
};

export const alertLocationPermission = () =>
  Alert.alert(t('위치 권한이 필요합니다'), t('설정에서 위치 접근을 허용해주세요'), [
    {text: t('취소'), style: 'cancel'},
    {text: t('설정 열기'), onPress: () => Linking.openSettings()},
  ]);
