import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import CameraIcon from '@/statics/icons/semi_camera.svg';
import MenuIcon from '@/statics/icons/menu.svg';
import UserIcon from '@/statics/icons/menu_user.svg';
import LogoutIcon from '@/statics/icons/menu_logout.svg';
import {useNavigation, CommonActions} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import TrashIcon from '@/statics/icons/trash.svg';
import {accountStore} from '@/stores/accountStore';
import {postNotificationStore} from '@/stores/postNotificationStore';

const Menu = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [modalVisible, setModalVisible] = useState(false);

  const openModal = () => {
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
  };

  const handleLogout = async () => {
    console.log('🚪 로그아웃 시작...');
    closeModal();

    try {
      postNotificationStore.disconnectSSE();
      await accountStore.logout();

      console.log('✅ 로그아웃 완료 - Home으로 이동');

      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{name: 'Home'}],
        }),
      );
    } catch (error) {
      console.error('❌ 로그아웃 실패:', error);
    }
  };

  const handleDeletedPosts = () => {
    closeModal();
    navigation.navigate('PostDeleted');
  };

  return (
    <View style={styles.header}>
      <View style={styles.leftContainer} />
      <View style={styles.rightContainer}>
        <TouchableOpacity style={styles.iconButton}>
          <CameraIcon width={25} height={25} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={openModal}>
          <MenuIcon width={25} height={25} />
        </TouchableOpacity>
      </View>
      <Modal
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}>
        <TouchableWithoutFeedback onPress={closeModal}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent1}>
              <TouchableOpacity style={styles.menuItem}>
                <UserIcon width={20} height={20} style={styles.iconMargin} />
                <Text style={styles.modalText}>계정 관리</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={handleDeletedPosts}>
                <TrashIcon width={20} height={20} style={styles.iconMargin} />
                <Text style={styles.modalText}>최근 삭제된 게시물</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleLogout}
                style={styles.lastMenuItem}>
                <LogoutIcon width={20} height={20} style={styles.iconMargin} />
                <Text style={styles.logoutText}>로그아웃</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.modalContent2}>
              <TouchableOpacity onPress={closeModal}>
                <Text style={styles.cancelText}>cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between', // 왼쪽, 오른쪽으로 배치
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 20,
    paddingHorizontal: 30,
  },
  leftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    marginLeft: 20,
  },
  iconMargin: {
    marginLeft: 20,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent1: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    marginHorizontal: 20,
    marginBottom: 20, // 하단에서 떨어지도록 추가
  },
  modalContent2: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    marginHorizontal: 20,
    marginBottom: 100, // 하단에서 떨어지도록 추가
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#cecece',
  },
  lastMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    borderBottomWidth: 0,
  },
  modalText: {
    fontSize: 14,
    fontWeight: 'regular',
    textAlign: 'center',
    paddingVertical: 20,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: 'regular',
    textAlign: 'center',
    paddingVertical: 20,
    color: '#ff0000',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: 'regular',
    textAlign: 'center',
    paddingVertical: 20,
    color: '#ff0000',
  },
});

export default Menu;
