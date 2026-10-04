import React, {useEffect, useRef} from 'react';
import {formatRelativeTimeEn} from '@/utils/dateUtils';
import {observer} from 'mobx-react-lite';
import {View, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Image, useColorScheme, Animated, Alert, } from 'react-native';
import {AppText} from '@/components/AppText';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {postNotificationStore} from '@/stores/postNotificationStore';
import {friendsStore} from '@/stores/friendsStore';
import {chatStore} from '@/stores/chatStore';
import {getChatRooms} from '@/apis';
import {Notification, PostReactionPayload, PokePayload, InquiryRepliedPayload} from '@/types/notificationTypes';
import {Colors, StaticColors} from '@/styles/colors';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import TrashIcon from '@/statics/icons/Chat/trash.svg';

// 이모지 매핑
const EMOJI_MAP: {[key: number]: string} = {
  1: '❤️',
  2: '😊',
  3: '🥳',
  4: '😮',
  5: '😍',
  6: '🥲',
};

const formatTime = (createdAt: string): string => formatRelativeTimeEn(createdAt);

export default observer(function Notifications() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  // 현재 열려있는 Swipeable ref 추적
  const openSwipeableRef = useRef<Swipeable | null>(null);

  useEffect(() => {
    // 화면 진입 시 알림 목록 로드
    postNotificationStore.fetchNotifications();
  }, []);

  // 삭제 핸들러
  const handleDelete = (item: Notification) => {
    Alert.alert('알림 삭제', '이 알림을 삭제하시겠습니까?', [
      {
        text: '취소',
        style: 'cancel',
        onPress: () => {
          openSwipeableRef.current?.close();
        },
      },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          try {
            await postNotificationStore.deleteNotification(item.groupId);
            openSwipeableRef.current?.close();
          } catch (error) {
            console.error('❌ 알림 삭제 실패:', error);
          }
        },
      },
    ]);
  };

  // 오른쪽 스와이프 액션 렌더링
  const renderRightActions = (
    progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>,
    item: Notification,
  ) => {
    return (
      <TouchableOpacity
        style={[styles.deleteAction, {backgroundColor: theme.danger}]}
        onPress={() => handleDelete(item)}>
        <TrashIcon width={24} height={24} color={theme.onDanger} />
      </TouchableOpacity>
    );
  };

  const handleNotificationPress = async (item: Notification) => {
    try {
      if (!item.isRead) {
        await postNotificationStore.markAsRead(item.groupId);
      }

      if (item.eventType === 'FRIEND_ACCEPT') {
        const friendId = item.fromUsers[0]?.id;
        if (friendId) {
          navigation.navigate('FriendFeed', {id: friendId});
        }
      } else if (item.eventType === 'INQUIRY_REPLIED') {
        // 답장 전문이 payload에 들어 있어 이동할 화면 없이 바로 보여준다
        const payload = item.payload as InquiryRepliedPayload;
        Alert.alert('문의 답변', payload.replyText);
      } else if (item.eventType === 'POKE') {
        const payload = item.payload as PokePayload;
        const chatRooms = await getChatRooms();
        const targetRoom = chatRooms.find(
          room => room.chatRoomId === payload.chatRoomId,
        );
        if (targetRoom) {
          chatStore.setSelectedChatRoom(targetRoom);
          navigation.navigate('ChatRoom', {});
        }
      } else {
        const payload = item.payload as PostReactionPayload;
        navigation.navigate('PostDetail', {postId: payload.postId});
      }
    } catch (error) {
      console.error('❌ 알림 처리 실패:', error);
    }
  };

  const renderNotification = ({item}: {item: Notification}) => {
    const isFriendAccept = item.eventType === 'FRIEND_ACCEPT';
    const isPoke = item.eventType === 'POKE';
    const isInquiryReply = item.eventType === 'INQUIRY_REPLIED';
    const replyText = isInquiryReply
      ? (item.payload as InquiryRepliedPayload).replyText
      : undefined;
    const reactionPayload = item.payload as PostReactionPayload;
    const firstEmoji = reactionPayload.topReactionEmojis?.[0] ?? reactionPayload.reactionEmojis?.[0];
    const emoji = EMOJI_MAP[firstEmoji] || '❤️';

    // 첫 번째 유저의 프로필 이미지 가져오기
    const firstUser = item.fromUsers?.[0];
    const profileImage = firstUser
      ? friendsStore.getFriendImage(firstUser.id)
      : undefined;

    return (
      <Swipeable
        renderRightActions={(progress, dragX) =>
          renderRightActions(progress, dragX, item)
        }
        onSwipeableOpen={() => {
          if (openSwipeableRef.current && openSwipeableRef.current !== null) {
            openSwipeableRef.current.close();
          }
        }}
        ref={ref => {
          if (ref) {
            openSwipeableRef.current = ref;
          }
        }}
        rightThreshold={40}>
        <TouchableOpacity
          style={[
            styles.notificationItem,
            {backgroundColor: theme.background},
            !item.isRead && {backgroundColor: theme.unreadBackground},
          ]}
          onPress={() => handleNotificationPress(item)}>
          {/* 왼쪽: 프로필 이미지 + 배지 */}
          <View style={styles.avatarContainer}>
            {profileImage ? (
              <Image source={{uri: profileImage}} style={styles.avatar} />
            ) : (
              <View
                style={[
                  styles.avatar,
                  styles.avatarPlaceholder,
                  {backgroundColor: theme.inputBackground},
                ]}
              />
            )}
            <View style={[styles.emojiBadge, {backgroundColor: theme.cardBackground}]}>
              <AppText style={styles.emojiBadgeText}>
                {isFriendAccept ? '👋' : isPoke ? '👉' : isInquiryReply ? '💬' : emoji}
              </AppText>
            </View>
          </View>

          {/* 중앙: 텍스트 */}
          <View style={styles.textContainer}>
            <AppText style={[styles.message, {color: theme.text}]}>
              {item.message}
            </AppText>
            {replyText ? (
              <AppText
                style={[styles.replyText, {color: theme.textSecondary}]}
                numberOfLines={2}>
                {replyText}
              </AppText>
            ) : null}
            <AppText style={[styles.timeText, {color: theme.textSecondary}]}>
              {formatTime(item.latestAt)}
            </AppText>
          </View>

          {/* 읽지 않은 알림 표시 */}
          {!item.isRead && <View style={[styles.unreadDot, {backgroundColor: theme.accent}]} />}
        </TouchableOpacity>
      </Swipeable>
    );
  };

  if (postNotificationStore.isLoading && !postNotificationStore.notifications.length) {
    return (
      <GestureHandlerRootView style={[styles.container, {backgroundColor: theme.background}]}>
        <ActivityIndicator size="large" color={theme.text} />
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={[styles.container, {backgroundColor: theme.background}]}>
      {postNotificationStore.error ? (
        <View style={styles.errorContainer}>
          <AppText style={[styles.errorText, {color: theme.textSecondary}]}>
            {postNotificationStore.error}
          </AppText>
          <TouchableOpacity
            style={[styles.retryButton, {backgroundColor: theme.buttonPrimary}]}
            onPress={() => postNotificationStore.fetchNotifications()}>
            <AppText style={[styles.retryText, {color: theme.onBrand}]}>Retry</AppText>
          </TouchableOpacity>
        </View>
      ) : postNotificationStore.notifications.length === 0 ? (
        <View style={styles.emptyContainer}>
          <AppText style={[styles.emptyText, {color: theme.textSecondary}]}>
            No notifications yet
          </AppText>
        </View>
      ) : (
        <FlatList
          data={postNotificationStore.notifications}
          renderItem={renderNotification}
          keyExtractor={item => item.groupId}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </GestureHandlerRootView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
  },
  listContainer: {
    paddingVertical: 8,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  avatarPlaceholder: {},
  replyText: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
  emojiBadge: {
    position: 'absolute',
    right: -4,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: StaticColors.shadow,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  emojiBadgeText: {
    fontSize: 12,
  },
  textContainer: {
    flex: 1,
    marginRight: 12,
  },
  message: {
    fontSize: 14,
    lineHeight: 18,
  },
  timeText: {
    fontSize: 12,
    marginTop: 2,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: 8,
  },
  deleteAction: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    height: '100%',
  },
});
