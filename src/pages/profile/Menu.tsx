import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TouchableWithoutFeedback,
  useColorScheme,
} from 'react-native';
import {Colors} from '@/styles/colors';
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
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const openModal = () => {
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
  };

  const handleLogout = async () => {
    closeModal();

    try {
      postNotificationStore.disconnectSSE();
      await accountStore.logout();

      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{name: 'Home'}],
        }),
      );
    } catch (error) {
    }
  };

  const handleDeletedPosts = () => {
    closeModal();
    navigation.navigate('PostDeleted');
  };

  const handleAccountSettings = () => {
    closeModal();
    navigation.navigate('AccountSettings');
  };

  return (
    <View style={[styles.header, {backgroundColor: theme.background}]}>
      <View style={styles.leftContainer} />
      <View style={styles.rightContainer}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => navigation.navigate('CameraScreen')}>
          <CameraIcon width={25} height={25} color={theme.text} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={openModal}>
          <MenuIcon width={25} height={25} color={theme.text} />
        </TouchableOpacity>
      </View>
      <Modal
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}>
        <TouchableWithoutFeedback onPress={closeModal}>
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent1, {backgroundColor: colorScheme === 'dark' ? 'rgba(30, 30, 30, 0.95)' : 'rgba(255, 255, 255, 0.9)', borderTopColor: theme.border}]}>
              <TouchableOpacity
                style={[styles.menuItem, {borderBottomColor: theme.border}]}
                onPress={handleAccountSettings}>
                <UserIcon width={20} height={20} style={styles.iconMargin} color={theme.text} />
                <Text style={[styles.modalText, {color: theme.text}]}>계정 관리</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.menuItem, {borderBottomColor: theme.border}]}
                onPress={handleDeletedPosts}>
                <TrashIcon width={20} height={20} style={styles.iconMargin} color={theme.text} />
                <Text style={[styles.modalText, {color: theme.text}]}>최근 삭제된 게시물</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleLogout}
                style={styles.lastMenuItem}>
                <LogoutIcon width={20} height={20} style={styles.iconMargin} color="#ff0000" />
                <Text style={styles.logoutText}>로그아웃</Text>
              </TouchableOpacity>
            </View>
            <View style={[styles.modalContent2, {backgroundColor: colorScheme === 'dark' ? 'rgba(30, 30, 30, 0.95)' : 'rgba(255, 255, 255, 0.9)', borderTopColor: theme.border}]}>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  leftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconButton: {},
  iconMargin: {
    marginLeft: 16,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  modalContent1: {
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    overflow: 'hidden',
  },
  modalContent2: {
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 40,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
  },
  lastMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 4,
    borderBottomWidth: 0,
  },
  modalText: {
    fontSize: 15,
    fontWeight: '400',
    paddingVertical: 16,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '400',
    paddingVertical: 16,
    color: '#FF3B30',
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 16,
    color: '#FF3B30',
  },
});

export default Menu;
