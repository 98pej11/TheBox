import React, {useState, useEffect, useRef} from 'react';
import {Modal, View, TouchableOpacity, TouchableWithoutFeedback, StyleSheet, ScrollView, TextInput, useColorScheme, ActivityIndicator, } from 'react-native';
import {AppText} from '@/components/AppText';
import {observer} from 'mobx-react-lite';
import * as Location from 'expo-location';
import {getModalData, LocationOption} from '@/statics/data/modalData';

const KAKAO_REST_API_KEY = '686ea208c99b8ed71e45178b4f6b9df3';
import CheckIcon from '@/statics/icons/NewPost/check.svg';
import {Colors} from '@/styles/colors';
import {friendsStore} from '@/stores/friendsStore';

interface SelectionModalProps {
  visible: boolean;
  modalType: 'category' | 'mention' | 'location' | null;
  tempSelected:
    | string[]
    | number[]
    | {locationName: string; latitude: number; longitude: number};
  onClose: () => void;
  onConfirm: () => void;
  onCancel: () => void;
  onToggleItem: (
    item:
      | string
      | number
      | {locationName: string; latitude: number; longitude: number},
  ) => void;
}

export const SelectionModal: React.FC<SelectionModalProps> = observer(({
  visible,
  modalType,
  tempSelected,
  onClose,
  onConfirm,
  onCancel,
  onToggleItem,
}) => {
  const _friendList = friendsStore.friendList;
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const isDark = colorScheme === 'dark';
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [nearbyPlaces, setNearbyPlaces] = useState<LocationOption[]>([]);
  const [searchResults, setSearchResults] = useState<LocationOption[]>([]);
  const [locationSearchText, setLocationSearchText] = useState('');
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 위치 모달 열릴 때 주변 장소 자동 검색 + 상태 초기화
  useEffect(() => {
    if (visible && modalType === 'location') {
      setLocationSearchText('');
      setSearchResults([]);
      fetchNearbyPlaces();
    }
  }, [visible, modalType]);

  const fetchNearbyPlaces = async () => {
    setIsLoadingLocation(true);
    try {
      const {status} = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setIsLoadingLocation(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const {latitude, longitude} = location.coords;
      const places: LocationOption[] = [];

      // 현재 위치 이름은 역지오코딩으로
      try {
        const reverseGeocode = await Location.reverseGeocodeAsync({latitude, longitude});
        if (reverseGeocode.length > 0) {
          const addr = reverseGeocode[0];
          const currentName =
            [addr.district, addr.street, addr.name].filter(Boolean).join(' ') || '현재 위치';
          places.push({locationName: currentName, latitude, longitude, isCurrentLocation: true});
        } else {
          places.push({locationName: '현재 위치', latitude, longitude, isCurrentLocation: true});
        }
      } catch {
        places.push({locationName: '현재 위치', latitude, longitude, isCurrentLocation: true});
      }

      // 카카오 API로 주변 장소 검색 (음식점, 카페, 관광명소, 문화시설, 지하철역)
      const categories = ['FD6', 'CE7', 'AT4', 'CT1', 'SW8'];
      const allPlaces: LocationOption[] = [];

      for (const category of categories) {
        try {
          const url = `https://dapi.kakao.com/v2/local/search/category.json?category_group_code=${category}&x=${longitude}&y=${latitude}&radius=1000&size=5&sort=distance`;
          const response = await fetch(url, {
            headers: {Authorization: `KakaoAK ${KAKAO_REST_API_KEY}`},
          });
          const data = await response.json();
          if (data.documents?.length > 0) {
            for (const place of data.documents) {
              if (!allPlaces.find(p => p.locationName === place.place_name)) {
                allPlaces.push({
                  locationName: place.place_name,
                  latitude: parseFloat(place.y),
                  longitude: parseFloat(place.x),
                });
              }
            }
          }
        } catch {}
      }

      setNearbyPlaces([...places, ...allPlaces.slice(0, 15)]);
    } catch (error) {
      setNearbyPlaces([{
        locationName: '현재 위치',
        latitude: 0,
        longitude: 0,
        isCurrentLocation: true,
      }]);
    } finally {
      setIsLoadingLocation(false);
    }
  };

  // 검색어 변경 시 지오코딩 검색 (debounce)
  useEffect(() => {
    if (modalType !== 'location') return;
    if (!locationSearchText.trim()) {
      setSearchResults([]);
      return;
    }

    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }

    searchTimerRef.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const url = `https://dapi.kakao.com/v2/local/search/keyword.json?query=${encodeURIComponent(locationSearchText.trim())}&size=15`;
        const response = await fetch(url, {
          headers: {Authorization: `KakaoAK ${KAKAO_REST_API_KEY}`},
        });
        const data = await response.json();
        const places: LocationOption[] = (data.documents || []).map((place: any) => ({
          locationName: place.place_name,
          latitude: parseFloat(place.y),
          longitude: parseFloat(place.x),
        }));
        setSearchResults(places);
      } catch {
        setSearchResults(
          nearbyPlaces.filter(p =>
            p.locationName.includes(locationSearchText.trim()),
          ),
        );
      } finally {
        setIsSearching(false);
      }
    }, 500);

    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, [locationSearchText]);

  const getModalTitle = (): string => {
    switch (modalType) {
      case 'category':
        return '카테고리';
      case 'mention':
        return '친구 태그';
      case 'location':
        return '위치 추가';
      default:
        return '';
    }
  };

  const isItemSelected = (item: any): boolean => {
    if (modalType === 'location') {
      if (typeof tempSelected === 'object' && !Array.isArray(tempSelected)) {
        return tempSelected.locationName === item.locationName;
      }
      return false;
    }
    if (!Array.isArray(tempSelected)) return false;
    if (modalType === 'category') {
      return (tempSelected as string[]).includes(item);
    } else if (modalType === 'mention') {
      const friendId = typeof item === 'object' ? item.id : item;
      return (tempSelected as number[]).includes(friendId);
    }
    return false;
  };

  const handleItemPress = async (item: any) => {
    if (modalType === 'mention' && typeof item === 'object') {
      onToggleItem(item.id);
    } else if (modalType === 'location' && typeof item === 'object') {
      onToggleItem({
        locationName: item.locationName,
        latitude: item.latitude,
        longitude: item.longitude,
      });
    } else {
      onToggleItem(item);
    }
  };

  const getDisplayText = (item: any): string => {
    if (modalType === 'mention' && typeof item === 'object') {
      return item.name;
    } else if (modalType === 'location' && typeof item === 'object') {
      return item.locationName;
    }
    return item;
  };

  const getModalItems = () => {
    if (modalType === 'location') {
      if (locationSearchText.trim()) {
        return searchResults;
      }
      return nearbyPlaces;
    }
    return getModalData()[modalType!] || [];
  };

  const renderModalItems = () => {
    if (!modalType) return null;

    if (modalType === 'location' && isSearching) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="small" color={theme.brand} />
          <AppText style={[styles.emptyText, {color: theme.textSecondary, marginTop: 8}]}>
            검색 중...
          </AppText>
        </View>
      );
    }

    const items = getModalItems();
    if (!items || items.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <AppText style={[styles.emptyText, {color: theme.textSecondary}]}>
            {modalType === 'location' && locationSearchText.trim()
              ? '검색 결과가 없습니다'
              : modalType === 'location'
              ? '주변 장소를 찾는 중...'
              : '항목이 없습니다'}
          </AppText>
        </View>
      );
    }

    return items.map((item: any, index: number) => {
      const isSelected = isItemSelected(item);
      const isLast = index === items.length - 1;
      const displayText = getDisplayText(item);

      return (
        <TouchableOpacity
          key={index}
          style={[
            styles.modalItem,
            {borderBottomColor: theme.border},
            isLast && {borderBottomWidth: 0},
            isSelected && {backgroundColor: isDark ? '#1a1a2e' : '#F8F4FF'},
          ]}
          onPress={() => handleItemPress(item)}>
          <View style={styles.modalItemContainer}>
            <View style={[
              styles.checkCircle,
              {borderColor: theme.inputBorder},
              isSelected && {
                backgroundColor: theme.brand,
                borderColor: theme.brand,
              },
            ]}>
              {isSelected && <CheckIcon width={12} height={12} color="#fff" />}
            </View>
            <AppText style={[
              styles.modalText,
              {color: theme.text},
              isSelected && {fontWeight: '600'},
            ]}>
              {displayText}
            </AppText>
            {modalType === 'location' && item.isCurrentLocation && (
              <AppText
                style={[
                  styles.currentLocationBadge,
                  {color: theme.brand, backgroundColor: theme.accentSoft},
                ]}>
                현위치
              </AppText>
            )}
          </View>
        </TouchableOpacity>
      );
    });
  };

  const bgColor = isDark ? '#1C1C1E' : '#fff';

  const isLocationModal = modalType === 'location';

  return (
    <Modal transparent={true} visible={visible} onRequestClose={onClose} animationType="slide">
      <View style={styles.modalOverlay}>
        {/* 상단 빈 영역 - 위치 모달이 아닐 때만 터치로 닫기 */}
        <TouchableWithoutFeedback onPress={isLocationModal ? undefined : onClose}>
          <View style={{flex: 1}} />
        </TouchableWithoutFeedback>
        <View style={[
          styles.modalContent,
          {backgroundColor: bgColor},
          isLocationModal && styles.modalContentLocation,
        ]}>
              {/* 핸들바 */}
              <View style={styles.handleBar}>
                <View style={[styles.handle, {backgroundColor: isDark ? '#555' : '#D1D1D6'}]} />
              </View>

              {/* 헤더 */}
              <View style={styles.header}>
                <AppText style={[styles.headerText, {color: theme.text}]}>
                  {getModalTitle()}
                </AppText>
              </View>

              {/* 위치 검색 입력 */}
              {modalType === 'location' && !isLoadingLocation && (
                <View style={styles.searchContainer}>
                  <TextInput
                    style={[
                      styles.searchInput,
                      {
                        backgroundColor: theme.inputBackground,
                        color: theme.text,
                      },
                    ]}
                    placeholder="장소 검색..."
                    placeholderTextColor={theme.textSecondary}
                    value={locationSearchText}
                    onChangeText={setLocationSearchText}
                  />
                </View>
              )}

              {/* 아이템 리스트 */}
              <ScrollView
                style={[styles.scrollView, isLocationModal && styles.scrollViewLocation]}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled">
                {isLoadingLocation ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color={theme.brand} />
                    <AppText style={[styles.loadingText, {color: theme.textSecondary}]}>
                      주변 장소를 찾고 있어요
                    </AppText>
                  </View>
                ) : (
                  renderModalItems()
                )}
              </ScrollView>

              {/* 하단 버튼 */}
              <View style={[styles.bottomButtons, {borderTopColor: theme.border}]}>
                <TouchableOpacity style={styles.bottomButton} onPress={onCancel}>
                  <AppText style={[styles.cancelButtonText, {color: theme.textSecondary}]}>
                    취소
                  </AppText>
                </TouchableOpacity>
                <View style={[styles.buttonDivider, {backgroundColor: theme.border}]} />
                <TouchableOpacity style={styles.bottomButton} onPress={onConfirm}>
                  <AppText style={[styles.confirmButtonText, {color: theme.brand}]}>
                    확인
                  </AppText>
                </TouchableOpacity>
              </View>
            </View>
        </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
    overflow: 'hidden',
  },
  modalContentLocation: {
    maxHeight: '85%',
  },
  handleBar: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 4,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerText: {
    fontSize: 18,
    fontWeight: '700',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  searchInput: {
    height: 40,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 14,
  },
  scrollView: {
    maxHeight: 360,
  },
  scrollViewLocation: {
    minHeight: 350,
    maxHeight: 400,
  },
  modalItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    marginRight: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalText: {
    fontSize: 15,
    flex: 1,
  },
  modalItem: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  currentLocationBadge: {
    fontSize: 11,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    overflow: 'hidden',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
  loadingContainer: {
    padding: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
  },
  bottomButtons: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingBottom: 34,
  },
  bottomButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonDivider: {
    width: StyleSheet.hairlineWidth,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '400',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
