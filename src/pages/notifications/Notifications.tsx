import React, {useEffect} from 'react';
import {observer} from 'mobx-react-lite';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  Image,
  useColorScheme,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {postNotificationStore} from '@/stores/postNotificationStore';
import {PostReactionNotification} from '@/types/notificationTypes';
import {Colors} from '@/styles/colors';

// 이모지 매핑
const EMOJI_MAP: {[key: number]: string} = {
  1: '❤️',
  2: '😊',
  3: '🥳',
  4: '😮',
  5: '😍',
  6: '🥲',
};

export default observer(function Notifications() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  useEffect(() => {
    // 화면 진입 시 알림 목록 로드
    // TODO: 백엔드 준비되면 주석 해제
    // postNotificationStore.fetchNotifications();

    // 임시 목데이터 (UI 확인용)
    const mockNotifications = [
      {
        postId: 101,
        totalCount: 5,
        message: 'People reacted to your post.',
        data: {
          emojis: [1, 2, 1, 3, 1],
          users: [
            {
              id: 1,
              firstName: 'kangsamuel',
              lastName: 'kang',
              imageUrl: 'https://i.pravatar.cc/150?img=1',
            },
            {
              id: 2,
              firstName: 'duck',
              lastName: 'ii',
              imageUrl: 'https://i.pravatar.cc/150?img=2',
            },
          ],
          postThumbnail: 'https://picsum.photos/200/200?random=1',
        },
        readStatus: false,
        timeBetween: 'Dec 1',
      },
      {
        postId: 102,
        totalCount: 12,
        message: 'People reacted to your post.',
        data: {
          emojis: [1, 1, 2, 2, 3, 4, 5, 5, 5, 6, 1, 2],
          users: [
            {
              id: 3,
              firstName: 'john',
              lastName: 'doe',
              imageUrl: 'https://i.pravatar.cc/150?img=3',
            },
            {
              id: 4,
              firstName: 'jane',
              lastName: 'smith',
              imageUrl: 'https://i.pravatar.cc/150?img=4',
            },
            {
              id: 5,
              firstName: 'alex',
              lastName: 'kim',
              imageUrl: 'https://i.pravatar.cc/150?img=5',
            },
          ],
          postThumbnail: 'https://picsum.photos/200/200?random=2',
        },
        readStatus: false,
        timeBetween: 'Nov 28',
      },
      {
        postId: 103,
        totalCount: 3,
        message: 'People reacted to your post.',
        data: {
          emojis: [5, 5, 5],
          users: [
            {
              id: 6,
              firstName: 'sarah',
              lastName: 'lee',
              imageUrl: 'https://i.pravatar.cc/150?img=6',
            },
          ],
          postThumbnail: 'https://picsum.photos/200/200?random=3',
        },
        readStatus: true,
        timeBetween: 'Nov 25',
      },
    ];

    // 목데이터를 store에 직접 설정
    postNotificationStore.notifications = mockNotifications;
  }, []);

  const handleNotificationPress = async (item: PostReactionNotification) => {
    try {
      // 읽음 처리
      if (!item.readStatus) {
        await postNotificationStore.markAsRead(item.postId);
      }

      // 게시물 상세로 이동
      navigation.navigate('PostDetail', {postId: item.postId});
    } catch (error) {
      console.error('❌ 알림 처리 실패:', error);
    }
  };

  const renderNotification = ({item}: {item: PostReactionNotification}) => {
    const users = (item.data as any).users || [];
    const postThumbnail = (item.data as any).postThumbnail;
    const displayUsers = users.slice(0, 2);
    const remainingCount = item.totalCount - displayUsers.length;

    // 사용자 이름 텍스트 생성
    let userNamesText = '';
    if (displayUsers.length > 0) {
      userNamesText = displayUsers
        .map((user: any) => `${user.firstName}${user.lastName}`)
        .join(', ');
    }

    return (
      <TouchableOpacity
        style={[
          styles.notificationItem,
          {backgroundColor: theme.background},
          !item.readStatus && {backgroundColor: theme.unreadBackground},
        ]}
        onPress={() => handleNotificationPress(item)}>
        {/* 왼쪽: 겹쳐진 프로필 이미지들 */}
        <View style={styles.avatarsContainer}>
          {displayUsers.map((user: any, index: number) => (
            <Image
              key={user.id}
              source={{uri: user.imageUrl}}
              style={[
                styles.avatar,
                index > 0 && {marginLeft: -12}, // 겹치기
              ]}
            />
          ))}
          {/* 하트 아이콘 */}
          <View style={styles.heartBadge}>
            <Text style={styles.heartIcon}>❤️</Text>
          </View>
        </View>

        {/* 중앙: 텍스트 */}
        <View style={styles.textContainer}>
          <Text style={styles.notificationText}>
            <Text style={[styles.userNames, {color: theme.text}]}>
              {userNamesText}
            </Text>
            {remainingCount > 0 && (
              <Text style={[styles.normalText, {color: theme.text}]}>
                {' '}
                and {remainingCount} {remainingCount === 1 ? 'other' : 'others'}
              </Text>
            )}
            <Text style={[styles.normalText, {color: theme.text}]}>
              {' '}
              liked your story.{' '}
            </Text>
            <Text style={[styles.timeText, {color: theme.textSecondary}]}>
              {item.timeBetween}
            </Text>
          </Text>
        </View>

        {/* 오른쪽: 게시물 썸네일 */}
        {postThumbnail && (
          <Image source={{uri: postThumbnail}} style={styles.postThumbnail} />
        )}

        {/* 읽지 않은 알림 표시 */}
        {!item.readStatus && <View style={styles.unreadDot} />}
      </TouchableOpacity>
    );
  };

  if (postNotificationStore.isLoading && !postNotificationStore.notifications.length) {
    return (
      <View style={[styles.container, {backgroundColor: theme.background}]}>
        <ActivityIndicator size="large" color={theme.text} />
      </View>
    );
  }

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>

      {postNotificationStore.error ? (
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, {color: theme.textSecondary}]}>
            {postNotificationStore.error}
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => postNotificationStore.fetchNotifications()}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : postNotificationStore.notifications.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, {color: theme.textSecondary}]}>
            No notifications yet
          </Text>
        </View>
      ) : (
        <FlatList
          data={postNotificationStore.notifications}
          renderItem={renderNotification}
          keyExtractor={item => item.postId.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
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
    backgroundColor: '#000',
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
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
  avatarsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#fff',
  },
  heartBadge: {
    position: 'absolute',
    right: -4,
    bottom: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heartIcon: {
    fontSize: 12,
  },
  textContainer: {
    flex: 1,
    marginRight: 12,
  },
  notificationText: {
    fontSize: 14,
    lineHeight: 18,
  },
  userNames: {
    fontWeight: 'bold',
  },
  normalText: {
    fontWeight: 'normal',
  },
  timeText: {},
  postThumbnail: {
    width: 44,
    height: 44,
    borderRadius: 4,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#0095f6',
    marginLeft: 8,
  },
});
