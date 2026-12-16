import React, {useState, useEffect, useRef} from 'react';
import {Modal, View, TouchableOpacity, TouchableWithoutFeedback, StyleSheet, ScrollView, TextInput, useColorScheme, ActivityIndicator, } from 'react-native';
import {AppText} from '@/components/AppText';
import {observer} from 'mobx-react-lite';
import * as Location from 'expo-location';
import {getModalData, LocationOption, categoryLabel} from '@/statics/data/modalData';

import {getNearbyPlaces, getPlaceSearch} from '@/apis';
import CheckIcon from '@/statics/icons/NewPost/check.svg';
import {Colors, StaticColors} from '@/styles/colors';
import {alertLocationPermission, getAddressName} from '@/utils/locationUtils';
import {t} from '@/i18n';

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
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [nearbyPlaces, setNearbyPlaces] = useState<LocationOption[]>([]);
  const [searchResults, setSearchResults] = useState<LocationOption[]>([]);
  const [locationSearchText, setLocationSearchText] = useState('');
  const [searchNotice, setSearchNotice] = useState('');
  // 429를 받으면 Retry-After 초 동안 서버 검색을 멈춘다 (모달을 닫았다 열어도 유지)
  const retryAfterRef = useRef(0);

  // 위치 모달 열릴 때 주변 장소 자동 검색 + 상태 초기화
  useEffect(() => {
    if (visible && modalType === 'location') {
      setLocationSearchText('');
      setSearchResults([]);
      setSearchNotice('');
      // 권한 거부 등으로 새로 못 받았을 때 이전에 연 위치의 목록이 남지 않게 비운다
      setNearbyPlaces([]);
      fetchNearbyPlaces();
    }
  }, [visible, modalType]);

  const fetchNearbyPlaces = async () => {
    setIsLoadingLocation(true);
    try {
      const {status} = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alertLocationPermission();
        return;
      }

      // 실내에선 High 정확도 측위가 수 초 걸려서, 1분 안에 받은 100m 이내 위치가 있으면 그걸 바로 쓴다
      const location =
        (await Location.getLastKnownPositionAsync({
          maxAge: 60_000,
          requiredAccuracy: 100,
        })) ??
        (await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        }));

      const {latitude, longitude} = location.coords;
      const places: LocationOption[] = [];

      places.push({
        locationName: await getAddressName(latitude, longitude),
        latitude,
        longitude,
        isCurrentLocation: true,
      });

      // 주변 장소를 못 받아도 현재 위치만으로 고를 수 있게 둔다
      const nearby = await getNearbyPlaces(latitude, longitude).catch(() => []);
      setNearbyPlaces([...places, ...nearby]);
    } catch {
      // 좌표를 못 받으면 (0, 0) 같은 가짜 위치를 넣지 않고 검색만 쓰게 한다
      setNearbyPlaces([]);
    } finally {
      setIsLoadingLocation(false);
    }
  };

  // 검색어 변경 시 지오코딩 검색 (debounce)
  useEffect(() => {
    if (modalType !== 'location') return;
    const query = locationSearchText.trim();
    if (!query) {
      setSearchResults([]);
      setSearchNotice('');
      setIsSearching(false);
      return;
    }

    // 검색어가 바뀐 뒤 늦게 도착한 이전 검색어의 응답이 최신 결과를 덮지 않게 한다
    let stale = false;
    const localMatches = () =>
      nearbyPlaces.filter(p => p.locationName.includes(query));
    const timer = setTimeout(async () => {
      const waitSec = Math.ceil((retryAfterRef.current - Date.now()) / 1000);
      if (waitSec > 0) {
        setSearchNotice(t('요청이 많아 {n}초 뒤에 다시 검색할 수 있어요', {n: waitSec}));
        setSearchResults(localMatches());
        return;
      }
      setIsSearching(true);
      let places: LocationOption[];
      let notice = '';
      try {
        places = await getPlaceSearch(
          query,
          nearbyPlaces.find(p => p.isCurrentLocation),
        );
      } catch (error: any) {
        const status = error?.response?.status;
        if (status === 429) {
          const sec = Number(error.response.headers?.['retry-after']) || 5;
          retryAfterRef.current = Date.now() + sec * 1000;
          notice = t('요청이 많아 {n}초 뒤에 다시 검색할 수 있어요', {n: sec});
        } else if (status === 502) {
          notice = t('장소 검색이 잠시 안 돼요. 잠시 뒤 다시 시도해 주세요');
        }
        places = localMatches();
      }
      if (!stale) {
        setSearchResults(places);
        setSearchNotice(notice);
        setIsSearching(false);
      }
    }, 300);

    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [locationSearchText]);

  const getModalTitle = (): string => {
    switch (modalType) {
      case 'category':
        return t('카테고리');
      case 'mention':
        return t('친구 태그');
      case 'location':
        return t('위치 추가');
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
    return modalType === 'category' ? categoryLabel(item) : item;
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
            {t('검색 중...')}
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
              ? t('검색 결과가 없습니다')
              : modalType === 'location'
              ? t('주변 장소를 찾지 못했어요. 장소를 검색해 보세요')
              : t('항목이 없습니다')}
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
            isSelected && {backgroundColor: theme.accentSoft},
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
              {isSelected && <CheckIcon width={12} height={12} color={theme.onBrand} />}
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
                {t('현위치')}
              </AppText>
            )}
          </View>
        </TouchableOpacity>
      );
    });
  };

  const bgColor = theme.surface;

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
                <View style={[styles.handle, {backgroundColor: theme.borderStrong}]} />
              </View>

              {/* 헤더 */}
              <View style={styles.header}>
                <AppText style={[styles.headerText, {color: theme.text}]}>
                  {getModalTitle()}
                </AppText>
              </View>

              {/* 위치 검색 입력 */}
              {/* 위치를 잡는 동안에도 바로 검색할 수 있게 항상 보여준다 */}
              {modalType === 'location' && (
                <View style={styles.searchContainer}>
                  <TextInput
                    style={[
                      styles.searchInput,
                      {
                        backgroundColor: theme.inputBackground,
                        color: theme.text,
                      },
                    ]}
                    placeholder={t('장소 검색...')}
                    placeholderTextColor={theme.textSecondary}
                    value={locationSearchText}
                    onChangeText={setLocationSearchText}
                    autoCorrect={false}
                    returnKeyType="search"
                    clearButtonMode="while-editing"
                  />
                </View>
              )}

              {/* 아이템 리스트 */}
              <ScrollView
                style={[styles.scrollView, isLocationModal && styles.scrollViewLocation]}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled">
                {isLoadingLocation && !locationSearchText.trim() ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color={theme.brand} />
                    <AppText style={[styles.loadingText, {color: theme.textSecondary}]}>
                      {t('주변 장소를 찾고 있어요')}
                    </AppText>
                  </View>
                ) : (
                  <>
                    {searchNotice ? (
                      <AppText style={[styles.emptyText, {color: theme.textSecondary}]}>
                        {searchNotice}
                      </AppText>
                    ) : null}
                    {renderModalItems()}
                  </>
                )}
              </ScrollView>

              {/* 하단 버튼 */}
              <View style={[styles.bottomButtons, {borderTopColor: theme.border}]}>
                <TouchableOpacity style={styles.bottomButton} onPress={onCancel}>
                  <AppText style={[styles.cancelButtonText, {color: theme.textSecondary}]}>
                    {t('취소')}
                  </AppText>
                </TouchableOpacity>
                <View style={[styles.buttonDivider, {backgroundColor: theme.border}]} />
                <TouchableOpacity style={styles.bottomButton} onPress={onConfirm}>
                  <AppText style={[styles.confirmButtonText, {color: theme.brand}]}>
                    {t('확인')}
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
    backgroundColor: StaticColors.scrim,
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
