import React, {useState} from 'react';
import {View, TouchableOpacity, StyleSheet, Modal, TouchableWithoutFeedback, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import {Colors, StaticColors} from '@/styles/colors';
import CameraIcon from '@/statics/icons/semi_camera.svg';
import MenuIcon from '@/statics/icons/menu.svg';
import UserIcon from '@/statics/icons/menu_user.svg';
import LogoutIcon from '@/statics/icons/menu_logout.svg';
import {useNavigation, CommonActions} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import TrashIcon from '@/statics/icons/trash.svg';
import {Headset, Prohibit} from 'phosphor-react-native';
import {accountStore} from '@/stores/accountStore';
import {postNotificationStore} from '@/stores/postNotificationStore';
import {t} from '@/i18n';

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

  const handleBlockedUsers = () => {
    closeModal();
    navigation.navigate('BlockedUsers');
  };

  const handleSupport = () => {
    closeModal();
    navigation.navigate('Support');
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
            <View style={[styles.modalContent1, {backgroundColor: theme.modalBackground, borderTopColor: theme.border}]}>
              <TouchableOpacity
                style={[styles.menuItem, {borderBottomColor: theme.border}]}
                onPress={handleAccountSettings}>
                <UserIcon width={20} height={20} style={styles.iconMargin} color={theme.text} />
                <AppText style={[styles.modalText, {color: theme.text}]}>{t('계정 관리')}</AppText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.menuItem, {borderBottomColor: theme.border}]}
                onPress={handleBlockedUsers}>
                <Prohibit size={20} style={styles.iconMargin} color={theme.text} />
                <AppText style={[styles.modalText, {color: theme.text}]}>{t('사용자 차단 관리')}</AppText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.menuItem, {borderBottomColor: theme.border}]}
                onPress={handleDeletedPosts}>
                <TrashIcon width={20} height={20} style={styles.iconMargin} color={theme.text} />
                <AppText style={[styles.modalText, {color: theme.text}]}>{t('최근 삭제된 게시물')}</AppText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.menuItem, {borderBottomColor: theme.border}]}
                onPress={handleSupport}>
                <Headset size={20} style={styles.iconMargin} color={theme.text} />
                <AppText style={[styles.modalText, {color: theme.text}]}>{t('고객센터')}</AppText>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleLogout}
                style={styles.lastMenuItem}>
                <LogoutIcon width={20} height={20} style={styles.iconMargin} color={theme.danger} />
                <AppText style={[styles.logoutText, {color: theme.danger}]}>{t('로그아웃')}</AppText>
              </TouchableOpacity>
            </View>
            <View style={[styles.modalContent2, {backgroundColor: theme.modalBackground, borderTopColor: theme.border}]}>
              <TouchableOpacity onPress={closeModal}>
                <AppText style={[styles.cancelText, {color: theme.text}]}>{t('취소')}</AppText>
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
    backgroundColor: StaticColors.scrim,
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
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 16,
  },
});

export default Menu;
