import React from 'react';
import {View, TouchableOpacity, StyleSheet, Image, useColorScheme} from 'react-native';
import {AppText} from '@/components/AppText';
import {Colors} from '@/styles/colors';
import {useNavigation, useNavigationState} from '@react-navigation/native';

import CameraIcon from '@/statics/icons/Footer/camera.svg';
import MapIcon from '@/statics/icons/Footer/map.svg';
import MapFillIcon from '@/statics/icons/Footer/map_fill.svg';
import ChatIcon from '@/statics/icons/Footer/chat.svg';
import ChatFillIcon from '@/statics/icons/Footer/chat_fill.svg';
import UserIcon from '@/statics/icons/Footer/user.svg';
import UserFillIcon from '@/statics/icons/Footer/user_fill.svg';
import {observer} from 'mobx-react-lite';
import {RootStackParamList} from '@/types/navigationTypes';
import {StackNavigationProp} from '@react-navigation/stack';
import {footerStore} from '@/stores/footerStore';
import {accountStore} from '@/stores/accountStore';

const leftTabs = [
  {Icon: MapIcon, FillIcon: MapFillIcon, label: 'Record', displayName: '기록'},
  {Icon: ChatIcon, FillIcon: ChatFillIcon, label: 'Chat', displayName: '메시지'},
];

const rightTabs = [
  {Icon: UserIcon, FillIcon: UserFillIcon, label: 'AllPosts', displayName: '전체피드'},
];

const Footer = observer(() => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const hasProfileImage = accountStore.userProfile.profileImageUrl !== '';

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
      navigation.navigate('Chat');
    } else if (label === 'Record') {
      navigation.navigate('Record');
    } else if (label === 'MyFeed') {
      navigation.navigate('MyFeed');
    }
  };

  const renderTab = (
    tab: {Icon: any; FillIcon: any; label: string; displayName: string},
  ) => {
    const isActive = currentRouteName === tab.label;
    const IconComponent = isActive ? tab.FillIcon : tab.Icon;
    return (
      <TouchableOpacity
        key={tab.label}
        style={styles.tabItem}
        onPress={() => handlePress(tab.label)}>
        <IconComponent
          width={24}
          height={24}
          color={isActive ? theme.text : '#999'}
        />
        <AppText
          style={[
            styles.tabLabel,
            {color: isActive ? theme.text : '#999'},
          ]}>
          {tab.displayName}
        </AppText>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.footer, {backgroundColor: theme.background}]}>
      {leftTabs.map(tab => renderTab(tab))}

      <View style={styles.cameraContainer}>
        <TouchableOpacity
          style={styles.cameraButton}
          onPress={() => handlePress('CameraScreen')}
          activeOpacity={0.8}>
          <CameraIcon width={28} height={28} color="#fff" />
        </TouchableOpacity>
      </View>

      {rightTabs.map(tab => renderTab(tab))}

      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => handlePress('MyFeed')}>
        {hasProfileImage ? (
          <Image
            source={{uri: accountStore.userProfile.profileImageUrl}}
            style={[
              styles.profileImage,
              {backgroundColor: colorScheme === 'dark' ? '#333' : '#EFEFEF'},
            ]}
          />
        ) : (
          <View
            style={[
              styles.defaultProfileContainer,
              {backgroundColor: colorScheme === 'dark' ? '#333' : '#EFEFEF'},
            ]}>
            <UserIcon width={18} height={18} color={theme.textSecondary} />
          </View>
        )}
        <AppText
          style={[
            styles.tabLabel,
            {color: currentRouteName === 'MyFeed' ? theme.text : '#999'},
          ]}>
          마이
        </AppText>
      </TouchableOpacity>
    </View>
  );
});

const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'flex-end',
    backgroundColor: '#fff',
    paddingTop: 10,
    paddingBottom: 34,
    position: 'absolute',
    bottom: 0,
    width: '100%',
    zIndex: 1000,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    gap: 4,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '500',
    marginTop: 2,
  },
  cameraContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -28,
  },
  cameraButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  profileImage: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  defaultProfileContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EFEFEF',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default Footer;
