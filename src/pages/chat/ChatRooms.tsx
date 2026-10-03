import React, {useState, useCallback, useRef} from 'react';
import {formatRelativeTimeKo} from '@/utils/dateUtils';
import {observer} from 'mobx-react-lite';
import {View, TouchableOpacity, StyleSheet, FlatList, SafeAreaView, Image, TextInput, ActivityIndicator, Animated, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {getChatRooms} from '@/apis';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import {GestureHandlerRootView} from 'react-native-gesture-handler';

import SearchIcon from '@/statics/icons/Feed/search.svg';
import PinIcon from '@/statics/icons/Chat/pin.svg';
import TrashIcon from '@/statics/icons/Chat/trash.svg';
import DisableBellIcon from '@/statics/icons/Chat/disabled-bell.svg';

import Footer from '@/components/Footer';
import {ChatRoomResponse} from '@/types/chat';
import {chatStore} from '@/stores/chatStore';
import {Colors} from '@/styles/colors';
import {formatFullName} from '@/utils/nameUtils';

export default observer(function ChatRooms() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [searchText, setSearchText] = useState('');
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  // API 관련 state
  const [chatRooms, setChatRooms] = useState<ChatRoomResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 현재 열려있는 Swipeable ref 추적
  const openSwipeableRef = useRef<Swipeable | null>(null);

  // 채팅룸 데이터 가져오기
  const fetchChatRooms = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getChatRooms();
      setChatRooms(data);
    } catch (err) {
      setError('채팅룸을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 화면이 처음 마운트될 때뿐 아니라, 이미 스택에 있던 화면이 다시 포커스될
  // 때도(예: 새 채팅방 생성 후 메시지 탭으로 복귀) 목록을 새로 불러온다
  useFocusEffect(
    useCallback(() => {
      fetchChatRooms();
    }, []),
  );

  const formatTime = (dateString?: string) => {
    if (!dateString) return '';
    return formatRelativeTimeKo(dateString);
  };

  const handleChatRoomPress = (chatRoom: ChatRoomResponse) => {
    // 열려있는 스와이프가 있다면 닫기
    if (openSwipeableRef.current) {
      openSwipeableRef.current.close();
    }
    chatStore.setSelectedChatRoom(chatRoom);
    navigation.navigate('ChatRoom');
  };

  // 스와이프 액션 핸들러
  const handlePin = (chatRoom: ChatRoomResponse) => {
    // 고정 로직 구현
    if (openSwipeableRef.current) {
      openSwipeableRef.current.close();
    }
  };

  const handleMute = (chatRoom: ChatRoomResponse) => {
    // 알림 끄기 로직 구현
    if (openSwipeableRef.current) {
      openSwipeableRef.current.close();
    }
  };

  const handleDelete = (chatRoom: ChatRoomResponse) => {
    // 삭제 확인 Alert 표시 후 삭제 로직 구현
    if (openSwipeableRef.current) {
      openSwipeableRef.current.close();
    }
  };

  // 오른쪽 스와이프 액션 버튼 렌더링
  const renderRightActions = (
    progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>,
    chatRoom: ChatRoomResponse,
  ) => {
    return (
      <View style={styles.swipeActionsContainer}>
        {/* 고정 버튼 */}
        <TouchableOpacity
          style={[styles.swipeAction, styles.pinAction, {backgroundColor: theme.inputBackground}]}
          onPress={() => handlePin(chatRoom)}>
          <AppText style={styles.swipeActionIcon}>
            <PinIcon color={theme.textSecondary} />
          </AppText>
        </TouchableOpacity>

        {/* 알림 끄기 버튼 */}
        <TouchableOpacity
          style={[styles.swipeAction, styles.muteAction, {backgroundColor: theme.border}]}
          onPress={() => handleMute(chatRoom)}>
          <AppText style={styles.swipeActionIcon}>
            <DisableBellIcon color={theme.textSecondary} />
          </AppText>
        </TouchableOpacity>

        {/* 삭제 버튼 */}
        <TouchableOpacity
          style={[styles.swipeAction, styles.deleteAction]}
          onPress={() => handleDelete(chatRoom)}>
          <AppText style={styles.swipeActionIcon}>
            <TrashIcon color="#fff" />
          </AppText>
        </TouchableOpacity>
      </View>
    );
  };

  // IMAGE/VIDEO는 content가 URL이라 목록엔 라벨로 대신 보여준다
  const getLastMessagePreview = (lastMessage: ChatRoomResponse['lastMessage']) => {
    if (!lastMessage) return '대화를 시작해보세요';
    const prefix = lastMessage.isMyMessage ? '나: ' : '';
    if (lastMessage.messageType === 'IMAGE') return `${prefix}사진`;
    if (lastMessage.messageType === 'VIDEO') return `${prefix}동영상`;
    if (lastMessage.messageType === 'POKE') return `${prefix}콕`;
    return `${prefix}${lastMessage.content ?? ''}`;
  };

  // 검색 필터링
  const filteredChatRooms = chatRooms.filter(room => {
    const fullName = formatFullName(room.userSummary);
    return fullName.toLowerCase().includes(searchText.toLowerCase());
  });

  // 채팅룸 아이템 렌더링
  const renderChatRoomItem = ({item}: {item: ChatRoomResponse}) => {
    const fullName = formatFullName(item.userSummary);
    const firstNameInitial = item.userSummary.firstName.charAt(0).toUpperCase();

    return (
      <Swipeable
        ref={ref => {
          // 새로운 스와이프가 열릴 때 이전 것 닫기
          if (ref && ref !== openSwipeableRef.current) {
            openSwipeableRef.current?.close();
          }
        }}
        renderRightActions={(progress, dragX) =>
          renderRightActions(progress, dragX, item)
        }
        overshootRight={false}
        rightThreshold={40}>
        <TouchableOpacity
          style={[styles.chatRoomItem, {backgroundColor: theme.background}]}
          onPress={() => handleChatRoomPress(item)}
          activeOpacity={0.7}>
          <View style={styles.profileContainer}>
            {item.userSummary.profileImageUrl ? (
              <Image
                source={{uri: item.userSummary.profileImageUrl}}
                style={styles.profileImage}
              />
            ) : (
              <View style={[styles.defaultProfile, {backgroundColor: theme.inputBackground}]}>
                <AppText style={[styles.profileInitial, {color: theme.text}]}>{firstNameInitial}</AppText>
              </View>
            )}
          </View>

          <View style={styles.chatRoomInfo}>
            <AppText style={[styles.userName, {color: theme.text}]}>{fullName}</AppText>
            <AppText style={[styles.lastMessage, {color: theme.textSecondary}]}>
              {getLastMessagePreview(item.lastMessage)}
            </AppText>
          </View>

          <View style={styles.rightContainer}>
            {item.lastMessage && (
              <AppText style={[styles.timeText, {color: theme.textSecondary}]}>
                {formatTime(item.lastMessage.createdAt)}
              </AppText>
            )}
          </View>
        </TouchableOpacity>
      </Swipeable>
    );
  };

  // 로딩 화면
  const renderLoading = () => (
    <View style={styles.centerContainer}>
      <ActivityIndicator size="large" color={theme.brand} />
      <AppText style={[styles.loadingText, {color: theme.textSecondary}]}>채팅룸을 불러오는 중...</AppText>
    </View>
  );

  // 에러 화면
  const renderError = () => (
    <View style={styles.centerContainer}>
      <AppText style={styles.errorText}>{error}</AppText>
      <TouchableOpacity
        style={[styles.retryButton, {backgroundColor: theme.brand}]}
        onPress={fetchChatRooms}>
        <AppText style={styles.retryText}>다시 시도</AppText>
      </TouchableOpacity>
    </View>
  );

  // 빈 목록 화면
  const renderEmpty = () => (
    <View style={styles.centerContainer}>
      <AppText style={[styles.emptyText, {color: theme.textSecondary}]}>채팅룸이 없습니다</AppText>
      <AppText style={[styles.emptySubText, {color: theme.textSecondary}]}>새로운 대화를 시작해보세요!</AppText>
    </View>
  );

  return (
    <GestureHandlerRootView style={[styles.container, {backgroundColor: theme.background}]}>
      <SafeAreaView style={[styles.safeArea, {backgroundColor: theme.background}]} />

      {/* 헤더 */}
      <View style={[styles.header, {borderBottomColor: theme.border}]}>
        <AppText style={[styles.headerTitle, {color: theme.text}]}>채팅</AppText>
      </View>

      {/* 검색바 */}
      <View style={styles.searchContainer}>
        <View style={[styles.searchBox, {backgroundColor: theme.inputBackground}]}>
          <SearchIcon width={16} height={16} style={styles.searchIcon} color={theme.textSecondary} />
          <TextInput
            style={[styles.searchInput, {color: theme.text}]}
            placeholder="친구 검색..."
            value={searchText}
            onChangeText={setSearchText}
            placeholderTextColor={theme.textSecondary}
          />
          {searchText.length > 0 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => setSearchText('')}>
              <AppText style={[styles.clearText, {color: theme.textSecondary}]}>×</AppText>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 채팅룸 목록 */}
      {loading ? (
        renderLoading()
      ) : error ? (
        renderError()
      ) : (
        <FlatList
          data={filteredChatRooms}
          renderItem={renderChatRoomItem}
          keyExtractor={item => item.chatRoomId.toString()}
          style={styles.chatRoomList}
          showsVerticalScrollIndicator={false}
          refreshing={loading}
          onRefresh={fetchChatRooms}
          ListEmptyComponent={renderEmpty}
          ItemSeparatorComponent={() => <View style={[styles.separator, {backgroundColor: theme.border}]} />}
        />
      )}

      <Footer />
    </GestureHandlerRootView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {},

  // 헤더 스타일
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },

  // 검색바 스타일
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    padding: 0,
  },
  clearButton: {
    padding: 5,
  },
  clearText: {
    fontSize: 18,
    fontWeight: 'bold',
  },

  // 채팅룸 목록 스타일
  chatRoomList: {
    flex: 1,
  },
  chatRoomItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  separator: {
    height: 1,
    marginLeft: 85,
  },

  // 스와이프 액션 스타일
  swipeActionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  swipeAction: {
    width: 75,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pinAction: {},
  muteAction: {},
  deleteAction: {
    backgroundColor: '#FF4E4E',
  },
  swipeActionIcon: {
    fontSize: 24,
  },

  // 프로필 관련 스타일
  profileContainer: {
    marginRight: 15,
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  defaultProfile: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    fontSize: 18,
    fontWeight: 'bold',
  },

  // 채팅룸 정보 스타일
  chatRoomInfo: {
    flex: 1,
    marginRight: 10,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  lastMessage: {
    fontSize: 14,
  },

  // 오른쪽 컨테이너 스타일
  rightContainer: {
    alignItems: 'flex-end',
  },
  timeText: {
    fontSize: 12,
    marginBottom: 5,
  },

  // 중앙 정렬 컨테이너
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },

  // 로딩 스타일
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },

  // 에러 스타일
  errorText: {
    fontSize: 16,
    color: '#ff4444',
    marginBottom: 20,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  // 빈 목록 스타일
  emptyText: {
    fontSize: 18,
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
  },
});
