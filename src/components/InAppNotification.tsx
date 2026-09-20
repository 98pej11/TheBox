import React, {useEffect, useRef} from 'react';
import {observer} from 'mobx-react-lite';
import {View, TouchableOpacity, StyleSheet, Animated, Platform, Image, } from 'react-native';
import {AppText} from '@/components/AppText';
import {chatToastStore} from '@/stores/chatToastStore';

interface InAppNotificationProps {
  onPress?: (roomKey: string) => void;
}

export const InAppNotification: React.FC<InAppNotificationProps> = observer(
  ({onPress}) => {
    const translateY = useRef(new Animated.Value(-120)).current;

    useEffect(() => {
      if (chatToastStore.visible) {
        translateY.setValue(-120); // 연속 알림 대비 초기화
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          tension: 120,
          friction: 10,
        }).start();
      } else {
        Animated.timing(translateY, {
          toValue: -120,
          duration: 250,
          useNativeDriver: true,
        }).start();
      }
    }, [chatToastStore.visible]);

    const current = chatToastStore.currentNotification;
    if (!current) return null;

    const {userName, content, roomKey, profileUrl} = current;

    const handlePress = () => {
      chatToastStore.hideNotification();
      if (onPress && roomKey) onPress(roomKey);
    };

    return (
      <Animated.View style={[styles.container, {transform: [{translateY}]}]}>
        <TouchableOpacity
          style={styles.notification}
          activeOpacity={0.9}
          onPress={handlePress}>
          <View style={styles.content}>
            {/* 프로필 원형 */}
            <View style={styles.avatar}>
              {profileUrl ? (
                <Image source={{uri: profileUrl}} style={styles.avatarImage} />
              ) : (
                <AppText style={styles.avatarText}>
                  {userName?.charAt(0).toUpperCase() || 'U'}
                </AppText>
              )}
            </View>
            {/* 텍스트 */}
            <View style={styles.textContainer}>
              <AppText style={styles.userName} numberOfLines={1}>
                {userName || '새 메시지'}
              </AppText>
              <AppText style={styles.message} numberOfLines={2}>
                {content}
              </AppText>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 10,
    left: 10,
    right: 10,
    zIndex: 9999,
  },
  notification: {
    backgroundColor: '#fff',
    borderRadius: 50, // 둥근 카드
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: {width: 0, height: 3},
    shadowRadius: 5,
    elevation: 6,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  textContainer: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111',
    marginBottom: 2,
  },
  message: {
    fontSize: 14,
    color: '#555',
    lineHeight: 18,
  },
});
