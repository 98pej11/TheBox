import React, {useState, useCallback, useRef} from 'react';
import {formatRelativeTimeKo} from '@/utils/dateUtils';
import {observer} from 'mobx-react-lite';
import {View, TouchableOpacity, StyleSheet, FlatList, SafeAreaView, TextInput, useColorScheme, } from 'react-native';
import {t} from '@/i18n';
import {AppText} from '@/components/AppText';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {getChatRooms} from '@/apis';
import {GestureHandlerRootView} from 'react-native-gesture-handler';

import SearchIcon from '@/statics/icons/Feed/search.svg';
import EmptySearchIcon from '@/statics/icons/search.svg';

import Footer from '@/components/Footer';
import {ChatRoomResponse} from '@/types/chat';
import {chatStore} from '@/stores/chatStore';
import {Colors} from '@/styles/colors';
import {formatChatPartnerName} from '@/utils/nameUtils';
import {Avatar} from '@/components/Avatar';
import {SkeletonList} from '@/components/Skeleton';
import {EmptyState} from '@/components/EmptyState';
import ChatIcon from '@/statics/icons/Footer/chat.svg';
import RefreshIcon from '@/statics/icons/refresh.svg';

export default observer(function ChatRooms() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [searchText, setSearchText] = useState('');
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  // API 관련 state
  const [chatRooms, setChatRooms] = useState<ChatRoomResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasLoadedRef = useRef(false);

  // 채팅룸 데이터 가져오기
  // 첫 진입에만 스켈레톤 — 탭 복귀마다 목록이 사라졌다 나타나는 깜빡임을 막는다
  const fetchChatRooms = async () => {
    try {
      if (!hasLoadedRef.current) setLoading(true);
      setError(null);
      const data = await getChatRooms();
      setChatRooms(data);
    } catch (err) {
      setError('채팅룸을 불러오는데 실패했습니다.');
    } finally {
      hasLoadedRef.current = true;
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchChatRooms();
    setRefreshing(false);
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
    chatStore.setSelectedChatRoom(chatRoom);
    navigation.navigate('ChatRoom', {});
  };

  // IMAGE/VIDEO는 content가 URL이라 목록엔 라벨로 대신 보여준다
  const getLastMessagePreview = (lastMessage: ChatRoomResponse['lastMessage']) => {
    if (!lastMessage) return t('대화를 시작해보세요');
    const body =
      lastMessage.messageType === 'IMAGE' ? t('사진')
      : lastMessage.messageType === 'VIDEO' ? t('동영상')
      : lastMessage.messageType === 'POKE' ? t('콕')
      : lastMessage.content ?? '';
    return lastMessage.isMyMessage ? t('나: {text}', {text: body}) : body;
  };

  // 검색 필터링
  const filteredChatRooms = chatRooms.filter(room => {
    const fullName = formatChatPartnerName(room.userSummary);
    return fullName.toLowerCase().includes(searchText.toLowerCase());
  });

  // 채팅룸 아이템 렌더링
  const renderChatRoomItem = ({item}: {item: ChatRoomResponse}) => {
    const fullName = formatChatPartnerName(item.userSummary);

    return (
      <TouchableOpacity
        style={[styles.chatRoomItem, {backgroundColor: theme.background}]}
        onPress={() => handleChatRoomPress(item)}
        activeOpacity={0.7}>
        <View style={styles.profileContainer}>
          <Avatar uri={item.userSummary.profileImageUrl} size={50} />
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
    );
  };

  // 로딩 화면
  const renderLoading = () => <SkeletonList avatarSize={50} />;

  // 에러 화면
  const renderError = () => (
    <EmptyState
      icon={RefreshIcon}
      title={t('채팅 목록을 불러오지 못했어요')}
      description={t('인터넷 연결을 확인하고 다시 시도해 주세요.')}
      actionLabel={t('다시 시도')}
      onAction={fetchChatRooms}
    />
  );

  // 빈 목록 화면
  // 검색 결과 없음과 대화 자체가 없음은 다음 행동이 달라서 나눈다
  const renderEmpty = () =>
    searchText ? (
      <EmptyState icon={EmptySearchIcon} title={t("'{query}'와(과)의 대화가 없어요", {query: searchText})} description={t('이름을 다시 확인해 주세요.')} />
    ) : (
      <EmptyState
        icon={ChatIcon}
        title={t('아직 대화가 없어요')}
        description={t('친구 목록에서 보내기 버튼을 눌러 첫 대화를 시작해 보세요.')}
        actionLabel={t('친구 목록 보기')}
        onAction={() => navigation.navigate('FriendList')}
      />
    );

  return (
    <GestureHandlerRootView style={[styles.container, {backgroundColor: theme.background}]}>
      <SafeAreaView style={[styles.safeArea, {backgroundColor: theme.background}]} />

      {/* 헤더 */}
      <View style={[styles.header, {borderBottomColor: theme.border}]}>
        <AppText style={[styles.headerTitle, {color: theme.text}]}>{t('채팅')}</AppText>
      </View>

      {/* 검색바 */}
      <View style={styles.searchContainer}>
        <View style={[styles.searchBox, {backgroundColor: theme.inputBackground}]}>
          <SearchIcon width={16} height={16} style={styles.searchIcon} color={theme.textSecondary} />
          <TextInput
            style={[styles.searchInput, {color: theme.text}]}
            placeholder={t('친구 검색...')}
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
          contentContainerStyle={styles.listContent}
          refreshing={refreshing}
          onRefresh={handleRefresh}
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
  // Footer(absolute)에 마지막 방이 가리지 않도록
  listContent: {
    flexGrow: 1,
    paddingBottom: 110,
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

  // 프로필 관련 스타일
  profileContainer: {
    marginRight: 15,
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
});
