import React, {useEffect, useRef} from 'react';
import {observer} from 'mobx-react-lite';
import {View, TouchableOpacity, StyleSheet, Animated, Platform, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import {getTheme, StaticColors} from '@/styles/colors';
import {sseNotificationToastStore} from '@/stores/sseNotificationToastStore';
import {SSEToastNotification} from '@/stores/sseNotificationToastStore';

interface SSENotificationToastProps {
  onPress?: (notification: SSEToastNotification) => void;
}

export const SSENotificationToast: React.FC<SSENotificationToastProps> =
  observer(({onPress}) => {
    const translateY = useRef(new Animated.Value(-120)).current;
    const theme = getTheme(useColorScheme());

    useEffect(() => {
      if (sseNotificationToastStore.visible) {
        translateY.setValue(-120);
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
    }, [sseNotificationToastStore.visible, translateY]);

    const current = sseNotificationToastStore.currentNotification;
    if (!current) return null;

    const handlePress = () => {
      sseNotificationToastStore.hideNotification();
      onPress?.(current);
    };

    const badge =
      current.eventType === 'FRIEND_ACCEPT'
        ? '👋'
        : current.eventType === 'POST_TAG'
        ? '🏷️'
        : current.eventType === 'INQUIRY_REPLIED'
        ? '💬'
        : '❤️';

    return (
      <Animated.View style={[styles.container, {transform: [{translateY}]}]}>
        <TouchableOpacity
          style={[styles.notification, {backgroundColor: theme.surface}]}
          activeOpacity={0.9}
          onPress={handlePress}>
          <View style={styles.content}>
            <View style={[styles.badge, {backgroundColor: theme.elevated}]}>
              <AppText style={styles.badgeText}>{badge}</AppText>
            </View>
            <View style={styles.textContainer}>
              <AppText style={[styles.userName, {color: theme.text}]} numberOfLines={1}>
                {current.fromUserName}
              </AppText>
              <AppText style={[styles.message, {color: theme.textSecondary}]} numberOfLines={2}>
                {current.message}
              </AppText>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  });

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 10,
    left: 10,
    right: 10,
    zIndex: 9999,
  },
  notification: {
    borderRadius: 50,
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
  badge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  badgeText: {
    fontSize: 20,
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
