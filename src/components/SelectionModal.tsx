import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {getModalData} from '@/statics/data/modalData';
import CheckIcon from '@/statics/icons/NewPost/check.svg';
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

export const SelectionModal: React.FC<SelectionModalProps> = ({
  visible,
  modalType,
  tempSelected,
  onClose,
  onConfirm,
  onCancel,
  onToggleItem,
}) => {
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
  const handleItemPress = (item: any) => {
    if (modalType === 'mention' && typeof item === 'object') {
      // mention인 경우 친구 ID를 전달
      onToggleItem(item.id);
    } else if (modalType === 'location' && typeof item === 'object') {
      // location인 경우 전체 객체를 전달
      onToggleItem(item);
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
          style={[styles.modelItem, isLast && {borderBottomWidth: 0}]}
          onPress={() => handleItemPress(item)}>
          <View style={styles.modalItemContainer}>
            <Text style={styles.checkmark}>
              {isSelected ? <CheckIcon color="#8426ee" /> : ''}
            </Text>
            <Text style={styles.modalText}>{displayText}</Text>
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
            <View style={styles.modalContent}>
              {/* 헤더 추가 */}
              <View style={styles.header}>
                <Text style={styles.headerText}>{getModalTitle()}</Text>
              </View>

              {/* 스크롤 뷰로 감싸기 */}
              <ScrollView style={styles.scrollView}>
                {renderModalItems()}
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>

          <TouchableWithoutFeedback onPress={() => {}}>
            <View style={[styles.modalContent, {marginBottom: 100}]}>
              <TouchableOpacity style={styles.actionButton} onPress={onConfirm}>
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
};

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
});
