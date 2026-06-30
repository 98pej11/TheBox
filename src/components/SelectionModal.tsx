import React, {useState, useEffect, useRef} from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  ScrollView,
  TextInput,
  useColorScheme,
  ActivityIndicator,
} from 'react-native';
import {observer} from 'mobx-react-lite';
import * as Location from 'expo-location';
import {getModalData, LocationOption} from '@/statics/data/modalData';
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

      // 역지오코딩으로 현재 위치 주소 가져오기
      const reverseGeocode = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      const places: LocationOption[] = [];

      // 현재 위치
      if (reverseGeocode.length > 0) {
        const addr = reverseGeocode[0];
        const currentName = [addr.district, addr.street, addr.name]
          .filter(Boolean)
          .join(' ') || '현재 위치';
        places.push({
          locationName: currentName,
          latitude,
          longitude,
          isCurrentLocation: true,
        });
      } else {
        places.push({
          locationName: '현재 위치',
          latitude,
          longitude,
          isCurrentLocation: true,
        });
      }

      // 주변 반경으로 약간씩 다른 위치 검색 (역지오코딩 활용)
      const offsets = [
        {lat: 0.002, lng: 0.002},
        {lat: -0.002, lng: 0.001},
        {lat: 0.001, lng: -0.002},
        {lat: -0.001, lng: -0.001},
        {lat: 0.003, lng: 0},
      ];

      for (const offset of offsets) {
        try {
          const nearbyGeocode = await Location.reverseGeocodeAsync({
            latitude: latitude + offset.lat,
            longitude: longitude + offset.lng,
          });
          if (nearbyGeocode.length > 0) {
            const addr = nearbyGeocode[0];
            const name = [addr.district, addr.street, addr.name]
              .filter(Boolean)
              .join(' ');
            if (name && !places.find(p => p.locationName === name)) {
              places.push({
                locationName: name,
                latitude: latitude + offset.lat,
                longitude: longitude + offset.lng,
              });
            }
          }
        } catch {}
      }

      setNearbyPlaces(places);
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
        const results = await Location.geocodeAsync(locationSearchText.trim());
        const places: LocationOption[] = [];

        for (const result of results.slice(0, 5)) {
          try {
            const reverseResults = await Location.reverseGeocodeAsync({
              latitude: result.latitude,
              longitude: result.longitude,
            });
            if (reverseResults.length > 0) {
              const addr = reverseResults[0];
              const name = [addr.region, addr.city, addr.district, addr.street, addr.name]
                .filter(Boolean)
                .join(' ');
              if (name && !places.find(p => p.locationName === name)) {
                places.push({
                  locationName: name,
                  latitude: result.latitude,
                  longitude: result.longitude,
                });
              }
            }
          } catch {}
        }

        // 기존 nearbyPlaces에서도 필터링
        const filtered = nearbyPlaces.filter(p =>
          p.locationName.includes(locationSearchText.trim()),
        );

        // 합치고 중복 제거
        const combined = [...filtered];
        for (const place of places) {
          if (!combined.find(c => c.locationName === place.locationName)) {
            combined.push(place);
          }
        }

        setSearchResults(combined);
      } catch {
        // 검색 실패 시 기존 목록에서 필터링만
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
          <ActivityIndicator size="small" color="#8426ee" />
          <Text style={[styles.emptyText, {color: theme.textSecondary, marginTop: 8}]}>
            검색 중...
          </Text>
        </View>
      );
    }

    const items = getModalItems();
    if (!items || items.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, {color: theme.textSecondary}]}>
            {modalType === 'location' && locationSearchText.trim()
              ? '검색 결과가 없습니다'
              : modalType === 'location'
              ? '주변 장소를 찾는 중...'
              : '항목이 없습니다'}
          </Text>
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
            {borderBottomColor: isDark ? '#333' : '#F0F0F0'},
            isLast && {borderBottomWidth: 0},
            isSelected && {backgroundColor: isDark ? '#1a1a2e' : '#F8F4FF'},
          ]}
          onPress={() => handleItemPress(item)}>
          <View style={styles.modalItemContainer}>
            <View style={[
              styles.checkCircle,
              isSelected && styles.checkCircleSelected,
            ]}>
              {isSelected && <CheckIcon width={12} height={12} color="#fff" />}
            </View>
            <Text style={[
              styles.modalText,
              {color: theme.text},
              isSelected && {fontWeight: '600'},
            ]}>
              {displayText}
            </Text>
            {modalType === 'location' && item.isCurrentLocation && (
              <Text style={styles.currentLocationBadge}>현위치</Text>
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
                <Text style={[styles.headerText, {color: theme.text}]}>
                  {getModalTitle()}
                </Text>
              </View>

              {/* 위치 검색 입력 */}
              {modalType === 'location' && !isLoadingLocation && (
                <View style={styles.searchContainer}>
                  <TextInput
                    style={[
                      styles.searchInput,
                      {
                        backgroundColor: isDark ? '#2C2C2E' : '#F2F2F7',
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
                    <ActivityIndicator size="small" color="#8426ee" />
                    <Text style={[styles.loadingText, {color: theme.textSecondary}]}>
                      주변 장소를 찾고 있어요
                    </Text>
                  </View>
                ) : (
                  renderModalItems()
                )}
              </ScrollView>

              {/* 하단 버튼 */}
              <View style={[styles.bottomButtons, {borderTopColor: isDark ? '#333' : '#F0F0F0'}]}>
                <TouchableOpacity style={styles.bottomButton} onPress={onCancel}>
                  <Text style={[styles.cancelButtonText, {color: theme.textSecondary}]}>
                    취소
                  </Text>
                </TouchableOpacity>
                <View style={[styles.buttonDivider, {backgroundColor: isDark ? '#333' : '#F0F0F0'}]} />
                <TouchableOpacity style={styles.bottomButton} onPress={onConfirm}>
                  <Text style={styles.confirmButtonText}>확인</Text>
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
    borderColor: '#D1D1D6',
    marginRight: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkCircleSelected: {
    backgroundColor: '#8426ee',
    borderColor: '#8426ee',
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
    color: '#8426ee',
    fontWeight: '600',
    backgroundColor: '#F3EAFF',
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
    color: '#8426ee',
  },
});
