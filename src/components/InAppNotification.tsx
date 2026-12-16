import React, {useEffect, useRef} from 'react';
import {observer} from 'mobx-react-lite';
import {View, TouchableOpacity, StyleSheet, Animated, Platform, Image, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import {getTheme, StaticColors} from '@/styles/colors';
import {chatToastStore} from '@/stores/chatToastStore';
import {t} from '@/i18n';

interface InAppNotificationProps {
  onPress?: (roomKey: string) => void;
}

export const InAppNotification: React.FC<InAppNotificationProps> = observer(
  ({onPress}) => {
    const translateY = useRef(new Animated.Value(-120)).current;
    const theme = getTheme(useColorScheme());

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
    }, [chatToastStore.visible, translateY]);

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
          style={[styles.notification, {backgroundColor: theme.surface}]}
          activeOpacity={0.9}
          onPress={handlePress}>
          <View style={styles.content}>
            {/* 프로필 원형 */}
            <View style={[styles.avatar, {backgroundColor: theme.elevated}]}>
              {profileUrl ? (
                <Image source={{uri: profileUrl}} style={styles.avatarImage} />
              ) : (
                <AppText style={[styles.avatarText, {color: theme.textSecondary}]}>
                  {userName?.charAt(0).toUpperCase() || 'U'}
                </AppText>
              )}
            </View>
            {/* 텍스트 */}
            <View style={styles.textContainer}>
              <AppText style={[styles.userName, {color: theme.text}]} numberOfLines={1}>
                {userName || t('새 메시지')}
              </AppText>
              <AppText style={[styles.message, {color: theme.textSecondary}]} numberOfLines={2}>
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
    borderRadius: 50, // 둥근 카드
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: StaticColors.shadow,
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
    fontWeight: 'bold',
    fontSize: 16,
  },
  textContainer: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  message: {
    fontSize: 14,
    lineHeight: 18,
  },
});
