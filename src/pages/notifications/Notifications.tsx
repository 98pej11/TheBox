import React, {useEffect, useRef, useState} from 'react';
import {formatRelativeTimeEn} from '@/utils/dateUtils';
import {observer} from 'mobx-react-lite';
import {View, FlatList, TouchableOpacity, StyleSheet, Image, useColorScheme, Animated, Alert, RefreshControl, } from 'react-native';
import {t} from '@/i18n';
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
import {showToast} from '@/stores/toastStore';
import {SkeletonList} from '@/components/Skeleton';
import {EmptyState} from '@/components/EmptyState';
import NoticeIcon from '@/statics/icons/Feed/notice.svg';
import RefreshIcon from '@/statics/icons/refresh.svg';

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
  // 실행취소를 기다리는 동안 목록에서만 숨겨 둔 알림
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await postNotificationStore.fetchNotifications();
    setRefreshing(false);
  };

  useEffect(() => {
    // 화면 진입 시 알림 목록 로드
    postNotificationStore.fetchNotifications();
  }, []);

  // 삭제 핸들러
  // 확인 팝업 없이 바로 지우고, 스낵바의 실행취소로 되돌릴 수 있게 한다.
  // 서버 삭제는 스낵바가 사라질 때(실행취소하지 않았을 때) 확정한다.
  const handleDelete = (item: Notification) => {
    const unhide = () => setHiddenIds(ids => ids.filter(id => id !== item.groupId));
    openSwipeableRef.current?.close();
    setHiddenIds(ids => [...ids, item.groupId]);
    showToast(t('알림을 삭제했어요'), {
      actionLabel: t('실행취소'),
      onAction: unhide,
      onDismiss: async () => {
        try {
          await postNotificationStore.deleteNotification(item.groupId);
        } catch (error) {
          console.error('❌ 알림 삭제 실패:', error);
          showToast(t('알림을 삭제하지 못했어요.'));
        } finally {
          unhide();
        }
      },
    });
  };

  const visibleNotifications = postNotificationStore.notifications.filter(
    n => !hiddenIds.includes(n.groupId),
  );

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
        Alert.alert(t('문의 답변'), payload.replyText);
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
        <SkeletonList />
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={[styles.container, {backgroundColor: theme.background}]}>
      {postNotificationStore.error ? (
        <EmptyState
          icon={RefreshIcon}
          title={t('알림을 불러오지 못했어요')}
          description={postNotificationStore.error}
          actionLabel={t('다시 시도')}
          onAction={() => postNotificationStore.fetchNotifications()}
        />
      ) : (
        <FlatList
          data={visibleNotifications}
          renderItem={renderNotification}
          keyExtractor={item => item.groupId}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={visibleNotifications.length ? styles.listContainer : styles.emptyList}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={theme.text} />
          }
          ListEmptyComponent={
            <EmptyState
              icon={NoticeIcon}
              title={t('아직 알림이 없어요')}
              description={t('친구의 반응이나 친구 수락 소식이 여기에 모여요.')}
            />
          }
        />
      )}
    </GestureHandlerRootView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContainer: {
    paddingVertical: 8,
  },
  emptyList: {
    flexGrow: 1,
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
