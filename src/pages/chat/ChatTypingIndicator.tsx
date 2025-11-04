import React from 'react';
import {View, Text, Image, StyleSheet, Animated} from 'react-native';
import {observer} from 'mobx-react-lite';
import {chatStore} from '@/stores/chatStore';

export const ChatTypingIndicator: React.FC = observer(() => {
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
  }, [chatStore.isOtherUserTyping]);

  if (!chatStore.isOtherUserTyping) {
    return null;
  }

  const userName = chatStore.selectedChatRoom
    ? `${chatStore.selectedChatRoom.userSummary.firstName}`
    : 'User';

  const profileImageUrl =
    chatStore.selectedChatRoom?.userSummary.profileImageUrl;

  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        {/* 👇 프로필 이미지 추가 */}
        <View style={styles.profileContainer}>
          {profileImageUrl ? (
            <Image
              source={{uri: profileImageUrl}}
              style={styles.profileImage}
            />
          ) : (
            <View style={styles.defaultProfile}>
              <Text style={styles.profileInitial}>
                {userName.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.textAndDotsContainer}>
          <View style={styles.dotsContainer}>
            <Animated.View
              style={[
                styles.dot,
                {
                  opacity: dotAnim1,
                },
              ]}
            />
            <Animated.View
              style={[
                styles.dot,
                {
                  opacity: dotAnim2,
                },
              ]}
            />
            <Animated.View
              style={[
                styles.dot,
                {
                  opacity: dotAnim3,
                },
              ]}
            />
          </View>
          <Text style={styles.typingText}>{userName} is typing</Text>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#f8f8f8',
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  // 👇 프로필 스타일 추가
  profileContainer: {
    marginRight: 10,
  },
  profileImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  defaultProfile: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666',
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
    backgroundColor: '#999',
    marginHorizontal: 2,
  },
  typingText: {
    fontSize: 13,
    color: '#999',
    fontStyle: 'italic',
  },
});
