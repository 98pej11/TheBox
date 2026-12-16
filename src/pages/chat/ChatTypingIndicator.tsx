import React from 'react';
import {View, StyleSheet, Animated, useColorScheme, } from 'react-native';
import {t} from '@/i18n';
import {AppText} from '@/components/AppText';
import {observer} from 'mobx-react-lite';
import {chatStore} from '@/stores/chatStore';
import {Colors} from '@/styles/colors';
import {Avatar} from '@/components/Avatar';

export const ChatTypingIndicator: React.FC = observer(() => {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const dotAnim1 = React.useRef(new Animated.Value(0)).current;
  const dotAnim2 = React.useRef(new Animated.Value(0)).current;
  const dotAnim3 = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (chatStore.isOtherUserTyping) {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(dotAnim1, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(dotAnim2, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(dotAnim3, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.parallel([
            Animated.timing(dotAnim1, {
              toValue: 0,
              duration: 0,
              useNativeDriver: true,
            }),
            Animated.timing(dotAnim2, {
              toValue: 0,
              duration: 0,
              useNativeDriver: true,
            }),
            Animated.timing(dotAnim3, {
              toValue: 0,
              duration: 0,
              useNativeDriver: true,
            }),
          ]),
        ]),
      );
      animation.start();
      return () => animation.stop();
    }
  }, [chatStore.isOtherUserTyping, dotAnim1, dotAnim2, dotAnim3]);

  if (!chatStore.isOtherUserTyping) {
    return null;
  }

  const userName = chatStore.selectedChatRoom
    ? `${chatStore.selectedChatRoom.userSummary.firstName}`
    : 'User';

  const profileImageUrl =
    chatStore.selectedChatRoom?.userSummary.profileImageUrl;

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      <View style={styles.contentContainer}>
        {/* 👇 프로필 이미지 추가 */}
        <View style={styles.profileContainer}>
          <Avatar uri={profileImageUrl} size={32} />
        </View>

        <View style={styles.textAndDotsContainer}>
          <View style={styles.dotsContainer}>
            <Animated.View
              style={[
                styles.dot,
                {opacity: dotAnim1, backgroundColor: theme.textSecondary},
              ]}
            />
            <Animated.View
              style={[
                styles.dot,
                {opacity: dotAnim2, backgroundColor: theme.textSecondary},
              ]}
            />
            <Animated.View
              style={[
                styles.dot,
                {opacity: dotAnim3, backgroundColor: theme.textSecondary},
              ]}
            />
          </View>
          <AppText style={[styles.typingText, {color: theme.textSecondary}]}>
            {t('{name}님이 입력 중', {name: userName})}
          </AppText>
        </View>
      </View>
    </View>
  );
});

// 색상은 theme에서 런타임으로 주입한다 — 여기엔 레이아웃만 둔다
const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  // 👇 프로필 스타일 추가
  profileContainer: {
    marginRight: 10,
  },
  textAndDotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginHorizontal: 2,
  },
  typingText: {
    fontSize: 13,
    fontStyle: 'italic',
  },
});
