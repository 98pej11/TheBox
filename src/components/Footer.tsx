import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Image, useColorScheme} from 'react-native';
import {Colors} from '@/styles/colors';
import {useNavigation, useNavigationState} from '@react-navigation/native';

import CameraIcon from '@/statics/icons/Footer/camera.svg';
import CameraFillIcon from '@/statics/icons/Footer/camera_fill.svg';
import MapIcon from '@/statics/icons/Footer/map.svg';
import MapFillIcon from '@/statics/icons/Footer/map_fill.svg';
import ChatIcon from '@/statics/icons/Footer/chat.svg';
import ChatFillIcon from '@/statics/icons/Footer/chat_fill.svg';
import UserIcon from '@/statics/icons/Footer/user.svg';
import UserFillIcon from '@/statics/icons/Footer/user_fill.svg';
import {observer} from 'mobx-react-lite';
import {accountStore} from '@/stores/accountStore';
import {RootStackParamList} from '@/types/navigationTypes';
import {StackNavigationProp} from '@react-navigation/stack';
import {footerStore} from '@/stores/footerStore';

const icons = [
  {Icon: MapIcon, FillIcon: MapFillIcon, label: 'Map'},
  {Icon: ChatIcon, FillIcon: ChatFillIcon, label: 'Chat'}, // Chat으로 다시 변경
  {Icon: CameraIcon, FillIcon: CameraFillIcon, label: 'CameraScreen'},
  {Icon: UserIcon, FillIcon: UserFillIcon, label: 'AllPosts'},
];

// Footer 컴포넌트 내에서 상태 확인
const Footer = observer(() => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const hasProfileImage = accountStore.userProfile.profileImageUrl !== '';
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  // 현재 화면 이름 가져오기
  const currentRouteName = useNavigationState(state => {
    if (state?.routes && state.index !== undefined) {
      return state.routes[state.index].name;
    }
    return '';
  });

  const handlePress = (label: string) => {
    footerStore.setActiveTab(label);

    if (label === 'CameraScreen') {
      navigation.navigate('CameraScreen');
    } else if (label === 'AllPosts') {
      navigation.navigate('AllPosts');
    } else if (label === 'Chat') {
      navigation.navigate('Chat'); // Chat 화면으로 이동
    } else if (label === 'Map') {
      // Map 화면 네비게이션 (아직 구현되지 않음)
      console.log('Map navigation not implemented yet');
    }
  };

  return (
    <View style={[styles.footer, {backgroundColor: theme.background, borderColor: theme.border}]}>
      {icons.map(({Icon, FillIcon, label}, index) => {
        const isActive = currentRouteName === label;
        const IconComponent = isActive ? FillIcon : Icon;
        return (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={() => handlePress(label)}>
            <IconComponent width={26} height={26} color={theme.text} />
          </TouchableOpacity>
        );
      })}
      <TouchableOpacity
        onPress={() => {
          footerStore.setActiveTab('MyFeed');
          navigation.navigate('MyFeed');
        }}>
        {hasProfileImage ? (
          <Image
            source={{uri: accountStore.userProfile.profileImageUrl}}
            style={styles.profileImage}
          />
        ) : (
          <View style={styles.defaultProfileContainer}>
            <Text style={styles.defaultProfileText}>no profile</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
});

const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#c6c6c6',
    paddingVertical: 15,
    paddingBottom: 34, // SafeArea까지 고려한 하단 패딩
    position: 'absolute',
    bottom: 0, // bottom: 20 -> bottom: 0으로 변경
    width: '100%',
    zIndex: 1000,
  },
  menuItem: {
    alignItems: 'center',
  },
  menuText: {
    color: 'white',
    fontSize: 12,
    marginTop: 4,
  },
  profileImage: {
    width: 30,
    height: 30,
    borderRadius: 20,
  },
  defaultProfileContainer: {
    width: 30,
    height: 30,
    borderRadius: 20,
    backgroundColor: '#EFEFEF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  defaultProfileText: {
    fontSize: 5,
    color: '#777',
    fontWeight: '500',
  },
});

export default Footer;
