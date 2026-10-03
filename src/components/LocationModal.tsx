import React, {useState, useEffect} from 'react';
import {Modal, View, TouchableOpacity, TouchableWithoutFeedback, StyleSheet, ScrollView, ActivityIndicator, Alert, Platform, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import * as Location from 'expo-location';
import {MapPin, Flame, House, Check} from 'phosphor-react-native';
import {getTheme} from '@/styles/colors';

interface LocationData {
  locationName: string;
  latitude: number;
  longitude: number;
}

interface LocationModalProps {
  visible: boolean;
  tempSelected: {
    locationName: string;
    latitude: number;
    longitude: number;
  };
  onClose: () => void;
  onConfirm: () => void;
  onCancel: () => void;
  onToggleItem: (location: {
    locationName: string;
    latitude: number;
    longitude: number;
  }) => void;
}

// 카카오 REST API 키
const KAKAO_REST_API_KEY = '686ea208c99b8ed71e45178b4f6b9df3';

export const LocationModal: React.FC<LocationModalProps> = ({
  visible,
  tempSelected,
  onClose,
  onConfirm,
  onCancel,
  onToggleItem,
}) => {
  const theme = getTheme(useColorScheme());
  const [isLoading, setIsLoading] = useState(false);
  const [locations, setLocations] = useState<LocationData[]>([]);
  const [currentLocation, setCurrentLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  // 기본 위치 목록
  const defaultLocations: LocationData[] = [
    {locationName: '서울', latitude: 37.5665, longitude: 126.978},
    {locationName: '부산', latitude: 35.1796, longitude: 129.0756},
    {locationName: '제주', latitude: 33.4996, longitude: 126.5312},
    {locationName: '인천', latitude: 37.4563, longitude: 126.7052},
    {locationName: '대구', latitude: 35.8714, longitude: 128.6014},
    {locationName: '대전', latitude: 36.3504, longitude: 127.3845},
    {locationName: '광주', latitude: 35.1595, longitude: 126.8526},
    {locationName: '울산', latitude: 35.5384, longitude: 129.3114},
  ];

  const getCurrentPosition = async (): Promise<{lat: number; lng: number}> => {
    const {status} = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      throw new Error('Location permission not granted');
    }
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    return {
      lat: location.coords.latitude,
      lng: location.coords.longitude,
    };
  };

  // 사용자 위치 기반 근처 장소 검색
  const searchNearbyPlaces = async (
    lat: number,
    lng: number,
  ): Promise<LocationData[]> => {
    try {
      if (!KAKAO_REST_API_KEY) {
        return [];
      }

      const radius = 3000; // 3km 반경
      const categories = ['AT4', 'FD6', 'CE7', 'PK6', 'OL7']; // 관광명소, 음식점, 카페, 주차장, 주유소
      let allPlaces: LocationData[] = [];

      for (const category of categories) {
        try {
          const url = `https://dapi.kakao.com/v2/local/search/category.json?category_group_code=${category}&x=${lng}&y=${lat}&radius=${radius}&size=5&sort=distance`;

          const response = await fetch(url, {
            headers: {
              Authorization: `KakaoAK ${KAKAO_REST_API_KEY}`,
            },
          });

          const data = await response.json();

          if (data.documents && data.documents.length > 0) {
            const places: LocationData[] = data.documents.map((place: any) => ({
              locationName: place.place_name,
              latitude: parseFloat(place.y),
              longitude: parseFloat(place.x),
            }));

            allPlaces = [...allPlaces, ...places];
          }
        } catch (error) {
        }
      }

      // 중복 제거 및 거리순 정렬, 최대 15개
      const uniquePlaces = allPlaces
        .filter(
          (place, index, self) =>
            index ===
            self.findIndex(p => p.locationName === place.locationName),
        )
        .slice(0, 15);

      return uniquePlaces;
    } catch (error) {
      return [];
    }
  };

  // 위치 권한 요청 및 근처 장소 가져오기
  const fetchNearbyLocations = async () => {
    setIsLoading(true);
    try {
      // 현재 위치 가져오기
      const position = await getCurrentPosition();
      setCurrentLocation(position);

      // 현재 위치 아이템
      const currentLocationItem: LocationData = {
        locationName: '현재 위치',
        latitude: position.lat,
        longitude: position.lng,
      };

      // 근처 장소 검색
      const nearbyPlaces = await searchNearbyPlaces(position.lat, position.lng);

      if (nearbyPlaces.length > 0) {
        setLocations([
          currentLocationItem,
          ...nearbyPlaces,
          ...defaultLocations,
        ]);
      } else {
        setLocations([currentLocationItem, ...defaultLocations]);
      }
    } catch (error) {
      // 위치 접근 실패 시 사용자에게 알림
      Alert.alert(
        '위치 접근 실패',
        '현재 위치를 가져올 수 없어 기본 장소를 표시합니다.\n\n설정에서 위치 권한을 허용해주세요.',
        [
          {
            text: '기본 장소 사용',
            onPress: () => setLocations(defaultLocations),
          },
        ],
      );

      setLocations(defaultLocations);
    } finally {
      setIsLoading(false);
    }
  };

  // 인기 장소만 검색 (위치 권한 없이)
  const fetchPopularPlaces = async () => {
    setIsLoading(true);
    try {
      const keywords = ['강남역', '홍대', '이태원', '명동', '신촌', '건대'];
      let allPlaces: LocationData[] = [];

      for (const keyword of keywords) {
        try {
          const url = `https://dapi.kakao.com/v2/local/search/keyword.json?query=${encodeURIComponent(
            keyword,
          )}&size=2`;

          const response = await fetch(url, {
            headers: {
              Authorization: `KakaoAK ${KAKAO_REST_API_KEY}`,
            },
          });

          const data = await response.json();

          if (data.documents && data.documents.length > 0) {
            const places: LocationData[] = data.documents.map((place: any) => ({
              locationName: place.place_name,
              latitude: parseFloat(place.y),
              longitude: parseFloat(place.x),
            }));

            allPlaces = [...allPlaces, ...places];
          }
        } catch (error) {
        }
      }

      const uniquePlaces = allPlaces
        .filter(
          (place, index, self) =>
            index ===
            self.findIndex(p => p.locationName === place.locationName),
        )
        .slice(0, 8);

      setLocations([...uniquePlaces, ...defaultLocations]);
    } catch (error) {
      setLocations(defaultLocations);
    } finally {
      setIsLoading(false);
    }
  };

  // 모달이 열릴 때 위치 기반 검색 시도
  useEffect(() => {
    if (visible) {
      fetchNearbyLocations();
    }
  }, [visible]);

  // 선택 여부 확인
  const isLocationSelected = (location: LocationData): boolean => {
    return (
      tempSelected.locationName !== '' &&
      tempSelected.locationName === location.locationName
    );
  };

  return (
    <Modal transparent={true} visible={visible} onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={() => {}}>
            <View
              style={[styles.modalContent, {backgroundColor: theme.modalBackground}]}>
              {/* 헤더 */}
              <View style={[styles.header, {borderBottomColor: theme.border}]}>
                <AppText style={[styles.headerText, {color: theme.text}]}>
                  위치 선택
                </AppText>
                <View style={styles.headerButtons}>
                  <TouchableOpacity
                    onPress={fetchNearbyLocations}
                    style={styles.headerButton}>
                    <MapPin size={20} color="#333" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={fetchPopularPlaces}
                    style={styles.headerButton}>
                    <Flame size={20} color="#333" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* 로딩 또는 위치 목록 */}
              <ScrollView style={styles.scrollView}>
                {isLoading ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={theme.brand} />
                    <AppText style={[styles.loadingText, {color: theme.textSecondary}]}>
                      {currentLocation
                        ? '근처 장소를 찾는 중...'
                        : '현재 위치를 확인하는 중...'}
                    </AppText>
                    <AppText style={[styles.subText, {color: theme.placeholder}]}>
                      GPS에서 실제 위치를 확인하고 있습니다
                    </AppText>
                  </View>
                ) : (
                  <>
                    {/* 도움말 */}
                    <View
                      style={[
                        styles.helpContainer,
                        styles.helpRow,
                        {backgroundColor: theme.elevated},
                      ]}>
                      <MapPin size={13} color={theme.textSecondary} />
                      <AppText style={[styles.helpText, {color: theme.textSecondary}]}>내 주변 장소 (2km 반경)</AppText>
                      <AppText style={[styles.helpText, {color: theme.textSecondary}]}>|</AppText>
                      <Flame size={13} color={theme.textSecondary} />
                      <AppText style={[styles.helpText, {color: theme.textSecondary}]}>인기 장소</AppText>
                    </View>

                    {locations.map((location, index) => {
                      const isSelected = isLocationSelected(location);
                      const isLast = index === locations.length - 1;
                      const isCurrentLocation =
                        location.locationName.includes('현재 위치');
                      const isNearbyPlace =
                        currentLocation && index > 0 && index <= 25;

                      return (
                        <TouchableOpacity
                          key={`${location.locationName}-${index}`}
                          style={[
                            styles.locationItem,
                            {borderBottomColor: theme.border},
                            isLast && {borderBottomWidth: 0},
                            isCurrentLocation && {backgroundColor: theme.accentSoft},
                            isNearbyPlace && {backgroundColor: theme.elevated},
                          ]}
                          onPress={() => onToggleItem(location)}>
                          <View style={styles.locationContainer}>
                            <View style={styles.locationInfo}>
                              <View style={styles.checkmark}>
                                {isSelected && (
                                  <Check size={16} color="#34C759" weight="bold" />
                                )}
                              </View>
                              <View>
                                <View style={styles.locationNameRow}>
                                  {isCurrentLocation && (
                                    <MapPin size={14} color={theme.brand} weight="fill" />
                                  )}
                                  {isNearbyPlace && (
                                    <House size={14} color={theme.text} weight="fill" />
                                  )}
                                  <AppText
                                    style={[
                                      styles.locationName,
                                      {color: theme.text},
                                      isCurrentLocation && {
                                        color: theme.brand,
                                        fontWeight: '600',
                                      },
                                      isNearbyPlace && {color: theme.text, fontWeight: '500'},
                                    ]}>
                                    {location.locationName}
                                  </AppText>
                                </View>
                                <AppText style={[styles.coordinates, {color: theme.textSecondary}]}>
                                  {location.latitude.toFixed(4)},{' '}
                                  {location.longitude.toFixed(4)}
                                </AppText>
                              </View>
                            </View>
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </>
                )}
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>

          {/* 버튼들 */}
          <TouchableWithoutFeedback onPress={() => {}}>
            <View
              style={[
                styles.modalContent,
                {backgroundColor: theme.modalBackground, marginBottom: 100},
              ]}>
              <TouchableOpacity
                style={[styles.actionButton, {borderBottomColor: theme.border}]}
                onPress={onConfirm}>
                <AppText style={[styles.actionButtonText, {color: theme.brand}]}>
                  confirm
                </AppText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  {borderBottomColor: theme.border, borderBottomWidth: 0},
                ]}
                onPress={onCancel}>
                <AppText style={[styles.actionButtonText, {color: theme.danger}]}>
                  cancel
                </AppText>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    marginHorizontal: 20,
    marginBottom: 15,
    maxHeight: '70%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerButtons: {
    flexDirection: 'row',
  },
  headerButton: {
    marginLeft: 10,
  },
  scrollView: {
    maxHeight: 400,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  subText: {
    marginTop: 5,
    fontSize: 14,
    textAlign: 'center',
  },
  helpContainer: {
    padding: 12,
    marginHorizontal: 10,
    marginTop: 10,
    borderRadius: 8,
  },
  helpRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  helpText: {
    fontSize: 13,
  },
  locationItem: {
    borderBottomWidth: 1,
    paddingVertical: 12,
  },
  locationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  checkmark: {
    marginRight: 12,
    width: 20,
    alignItems: 'center',
  },
  locationNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationName: {
    fontSize: 16,
    fontWeight: '500',
  },
  coordinates: {
    fontSize: 12,
    marginTop: 2,
  },
  actionButton: {
    borderBottomWidth: 1,
    paddingVertical: 15,
  },
  actionButtonText: {
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
});
