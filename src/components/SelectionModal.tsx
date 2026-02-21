import React, {useState} from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  ScrollView,
  useColorScheme,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {observer} from 'mobx-react-lite';
import Geolocation from 'react-native-geolocation-service';
import {request, PERMISSIONS, RESULTS} from 'react-native-permissions';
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
  // friendsStore.friendList를 구독하여 변경 감지
  const _friendList = friendsStore.friendList;
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const isDark = colorScheme === 'dark';
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  // 위치 권한 요청
  const requestLocationPermission = async (): Promise<boolean> => {
    try {
      const permission = Platform.OS === 'ios'
        ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
        : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

      const result = await request(permission);
      return result === RESULTS.GRANTED;
    } catch (error) {
      console.error('위치 권한 요청 실패:', error);
      return false;
    }
  };

  // 현재 위치 가져오기
  const getCurrentLocation = async (): Promise<{latitude: number; longitude: number} | null> => {
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      Alert.alert('권한 필요', '위치 정보를 사용하려면 위치 권한이 필요합니다.');
      return null;
    }

    return new Promise((resolve) => {
      Geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          console.error('위치 가져오기 실패:', error);
          Alert.alert('오류', '현재 위치를 가져올 수 없습니다.');
          resolve(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
        }
      );
    });
  };

  // 모달 타이틀 가져오기
  const getModalTitle = (): string => {
    switch (modalType) {
      case 'category':
        return 'Category';
      case 'mention':
        return 'Mention';
      case 'location':
        return 'Location';
      default:
        return '';
    }
  };

  // 선택 여부 확인 함수
  const isItemSelected = (item: any): boolean => {
    if (modalType === 'location') {
      // location은 객체 형태로 비교
      if (typeof tempSelected === 'object' && !Array.isArray(tempSelected)) {
        return tempSelected.locationName === item.locationName;
      }
      return false;
    }

    if (!Array.isArray(tempSelected)) {
      return false;
    }

    if (modalType === 'category') {
      // category는 문자열 배열
      return (tempSelected as string[]).includes(item);
    } else if (modalType === 'mention') {
      // mention은 숫자 배열 (친구 ID들)
      const friendId = typeof item === 'object' ? item.id : item;
      return (tempSelected as number[]).includes(friendId);
    }

    return false;
  };

  // 아이템 클릭 핸들러
  const handleItemPress = async (item: any) => {
    if (modalType === 'mention' && typeof item === 'object') {
      // mention인 경우 친구 ID를 전달
      onToggleItem(item.id);
    } else if (modalType === 'location' && typeof item === 'object') {
      // location인 경우
      if (item.isCurrentLocation) {
        // 현재 위치를 선택한 경우 GPS에서 좌표 가져오기
        setIsLoadingLocation(true);
        const coords = await getCurrentLocation();
        setIsLoadingLocation(false);

        if (coords) {
          const locationData = {
            locationName: '현재 위치',
            latitude: coords.latitude,
            longitude: coords.longitude,
          };
          console.log('📍 현재 위치:', locationData);
          onToggleItem(locationData);
        }
      } else {
        // 일반 위치를 선택한 경우 전체 객체를 전달
        onToggleItem(item);
      }
    } else {
      // category인 경우 아이템 자체를 전달
      onToggleItem(item);
    }
  };

  // 아이템 표시 텍스트 가져오기
  const getDisplayText = (item: any): string => {
    if (modalType === 'mention' && typeof item === 'object') {
      return item.name; // 친구 이름 표시
    } else if (modalType === 'location' && typeof item === 'object') {
      return item.locationName; // 위치 이름 표시
    }
    return item; // 문자열인 경우 그대로 표시
  };

  // 모달 데이터 렌더링
  const renderModalItems = () => {
    if (!modalType) return null;

    const modalData = getModalData()[modalType];
    if (!modalData) return null;

    return modalData.map((item, index) => {
      const isSelected = isItemSelected(item);
      const isLast = index === modalData.length - 1;
      const displayText = getDisplayText(item);

      return (
        <TouchableOpacity
          key={index}
          style={[styles.modelItem, {borderBottomColor: theme.border}, isLast && {borderBottomWidth: 0}]}
          onPress={() => handleItemPress(item)}>
          <View style={styles.modalItemContainer}>
            <Text style={styles.checkmark}>
              {isSelected ? <CheckIcon color="#8426ee" /> : ''}
            </Text>
            <Text style={[styles.modalText, {color: theme.text}]}>{displayText}</Text>
          </View>
        </TouchableOpacity>
      );
    });
  };

  return (
    <Modal transparent={true} visible={visible} onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={() => {}}>
            <View style={[styles.modalContent, {backgroundColor: isDark ? 'rgba(38, 38, 38, 0.95)' : 'rgba(255, 255, 255, 0.95)'}]}>
              {/* 헤더 추가 */}
              <View style={[styles.header, {borderBottomColor: theme.border}]}>
                <Text style={[styles.headerText, {color: theme.text}]}>{getModalTitle()}</Text>
              </View>

              {/* 스크롤 뷰로 감싸기 */}
              <ScrollView style={styles.scrollView}>
                {isLoadingLocation ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#8426ee" />
                    <Text style={[styles.loadingText, {color: theme.text}]}>위치 가져오는 중...</Text>
                  </View>
                ) : (
                  renderModalItems()
                )}
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>

          <TouchableWithoutFeedback onPress={() => {}}>
            <View style={[styles.modalContent, {marginBottom: 100, backgroundColor: isDark ? 'rgba(38, 38, 38, 0.95)' : 'rgba(255, 255, 255, 0.95)'}]}>
              <TouchableOpacity style={[styles.actionButton, {borderBottomColor: theme.border}]} onPress={onConfirm}>
                <Text style={[styles.actionButtonText, {color: '#008000'}]}>
                  confirm
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, {borderBottomWidth: 0}]}
                onPress={onCancel}>
                <Text style={[styles.actionButtonText, {color: '#ff0000'}]}>
                  cancel
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
});

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    marginHorizontal: 20,
    marginBottom: 15,
    maxHeight: '70%',
  },
  header: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    alignItems: 'center',
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  scrollView: {
    maxHeight: 400,
  },
  modalItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  checkmark: {
    marginRight: 10,
    width: 20,
  },
  modalText: {
    fontSize: 15,
    textAlign: 'left',
    paddingVertical: 15,
    flex: 1,
  },
  modelItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  actionButton: {
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingVertical: 15,
  },
  actionButtonText: {
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
});
