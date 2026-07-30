import React, {useState, useEffect, useRef, useMemo} from 'react';
import {observer} from 'mobx-react-lite';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  SafeAreaView,
  Modal,
  ScrollView,
  useColorScheme,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import postStore from '@/stores/postStore';
import {Post} from '@/types/postTypes';
import LogoIcon from '@/statics/icons/Feed/logo.svg';
import NoticeIcon from '@/statics/icons/Feed/notice.svg';
import SearchIcon from '@/statics/icons/Feed/search.svg';
import Footer from '@/components/Footer';
import PostItem from './PostItem';
import {useComments} from '@/hooks/useComments';
import {useEmojiReactions} from '@/hooks/useEmojiReactions';
import {Colors} from '@/styles/colors';
import {DUMMY_POSTS, DUMMY_FRIEND_LIST, DUMMY_MY_INFO} from '@/apis/dummyData';

const EMOJI_OPTIONS = [
  {emoji: '❤️', iconType: 1},
  {emoji: '😊', iconType: 2},
  {emoji: '🥳', iconType: 3},
  {emoji: '😮', iconType: 4},
  {emoji: '😍', iconType: 5},
  {emoji: '🥲', iconType: 6},
];

const PIN_COLORS = [
  {bg: '#A8D8B9', text: '#2E5339'},
  {bg: '#A8C8E8', text: '#28425E'},
  {bg: '#C5B3E6', text: '#463263'},
  {bg: '#F5D5A8', text: '#6B4E1E'},
  {bg: '#F2B8C6', text: '#6E2B3D'},
  {bg: '#B8DEDE', text: '#2C5454'},
];

// userId → 이름 (나 + 친구)
const USER_NAME_MAP: Record<number, string> = {
  [DUMMY_MY_INFO.id]: DUMMY_MY_INFO.firstName,
  ...Object.fromEntries(DUMMY_FRIEND_LIST.friendList.map(f => [f.id, f.firstName])),
};

export default observer(function AllPosts() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const flatListRef = useRef<FlatList>(null);

  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [pageHeight, setPageHeight] = useState(0);

  const comments = useComments();
  const emojiReactions = useEmojiReactions();

  const allPosts = DUMMY_POSTS.results as Post[];

  // 게시물에 등장하는 사용자 (노출 순서 유지)
  const users = useMemo(() => {
    const seen = new Map<number, string>();
    for (const post of allPosts) {
      if (!seen.has(post.userId)) {
        seen.set(post.userId, USER_NAME_MAP[post.userId] ?? `사용자${post.userId}`);
      }
    }
    return Array.from(seen.entries()).map(([userId, firstName]) => ({
      userId,
      firstName,
    }));
  }, [allPosts]);

  // userId → 색상
  const colorByUserId = useMemo(() => {
    const map = new Map<number, (typeof PIN_COLORS)[0]>();
    users.forEach((user, i) => map.set(user.userId, PIN_COLORS[i % PIN_COLORS.length]));
    return map;
  }, [users]);

  // 필터링된 게시물
  const filteredPosts = useMemo(
    () =>
      selectedUserId === null
        ? allPosts
        : allPosts.filter(p => p.userId === selectedUserId),
    [allPosts, selectedUserId],
  );

  // 필터 변경 시 맨 처음으로
  useEffect(() => {
    if (filteredPosts.length > 0 && pageHeight > 0) {
      flatListRef.current?.scrollToIndex({index: 0, animated: false});
    }
  }, [selectedUserId]);

  const renderPost = ({item}: {item: Post}) => (
    <PostItem
      item={item}
      pageHeight={pageHeight}
      userColor={colorByUserId.get(item.userId) ?? PIN_COLORS[0]}
      userName={USER_NAME_MAP[item.userId] ?? `사용자${item.userId}`}
      commentText={comments.commentTexts[item.id] || ''}
      onCommentChange={text => comments.handleCommentChange(item.id, text)}
      onSendComment={() => comments.handleSendComment(item.id)}
      onEmojiButtonPress={() => emojiReactions.handleEmojiButtonPress(item.id)}
      emojiButtonRef={ref => {
        if (ref) emojiReactions.emojiButtonRefs.current[item.id] = ref;
      }}
      inputRef={ref => {
        if (ref) comments.inputRefs.current[item.id] = ref;
      }}
    />
  );

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      <SafeAreaView style={{backgroundColor: theme.background}} />

      {/* 헤더 */}
      <View style={[styles.header, {backgroundColor: theme.background}]}>
        <LogoIcon fill={theme.text} color={theme.text} />
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconButton}>
            <SearchIcon color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation.navigate('Notifications')}>
            <NoticeIcon color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* 사용자 필터 칩 */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipWrapper}
        contentContainerStyle={styles.chipRow}>
        <TouchableOpacity
          style={[
            styles.chip,
            selectedUserId === null
              ? styles.chipActive
              : {backgroundColor: theme.inputBackground},
          ]}
          onPress={() => setSelectedUserId(null)}>
          <Text
            style={[
              styles.chipText,
              selectedUserId === null
                ? styles.chipTextActive
                : {color: theme.text},
            ]}>
            전체
          </Text>
        </TouchableOpacity>
        {users.map(user => {
          const isActive = selectedUserId === user.userId;
          const color = colorByUserId.get(user.userId) ?? PIN_COLORS[0];
          return (
            <TouchableOpacity
              key={user.userId}
              style={[
                styles.chip,
                {backgroundColor: isActive ? color.bg : theme.inputBackground},
              ]}
              onPress={() => setSelectedUserId(user.userId)}>
              <Text
                style={[
                  styles.chipText,
                  {
                    color: isActive ? color.text : theme.text,
                    fontWeight: isActive ? '600' : '500',
                  },
                ]}>
                {user.firstName}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* 페이징 피드 */}
      <View
        style={{flex: 1}}
        onLayout={e => {
          const h = e.nativeEvent.layout.height;
          if (h > 0) setPageHeight(h);
        }}>
        {pageHeight > 0 && (
          <FlatList
            ref={flatListRef}
            data={filteredPosts}
            renderItem={renderPost}
            keyExtractor={item => item.id.toString()}
            pagingEnabled
            showsVerticalScrollIndicator={false}
            getItemLayout={(_, index) => ({
              length: pageHeight,
              offset: pageHeight * index,
              index,
            })}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            style={{flex: 1}}
          />
        )}
      </View>

      <Footer />

      {/* 이모지 모달 */}
      <Modal
        visible={emojiReactions.isReactionStatsOpen}
        transparent
        animationType="fade"
        onRequestClose={emojiReactions.closeReactionStatsModal}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={emojiReactions.closeReactionStatsModal}>
          {emojiReactions.emojiButtonLayout && (
            <View
              style={[
                styles.emojiPickerContainer,
                {
                  position: 'absolute',
                  left: Math.max(10, emojiReactions.emojiButtonLayout.x - 80),
                  top: Math.max(50, emojiReactions.emojiButtonLayout.y - 110),
                },
              ]}>
              <Text style={styles.emojiTitle}>Send Reaction</Text>
              <View style={styles.emojiRow}>
                {EMOJI_OPTIONS.map((opt, index) => {
                  const reactionData = postStore.reactionStat?.reactions.find(
                    r => r.iconType === opt.iconType,
                  );
                  const isMine = reactionData?.isMine || false;
                  return (
                    <View key={index} style={styles.emojiContainer}>
                      <TouchableOpacity
                        style={[styles.emojiItem, isMine && styles.emojiItemSelected]}
                        onPress={() =>
                          emojiReactions.handleEmojiPick(opt.emoji, opt.iconType)
                        }>
                        <Text style={styles.emojiText}>{opt.emoji}</Text>
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
            </View>
          )}
        </TouchableOpacity>
      </Modal>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    marginLeft: 10,
    padding: 6,
  },
  chipWrapper: {
    marginTop: 12,
  },
  chipRow: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipActive: {
    backgroundColor: '#1a1a1a',
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#ffffff',
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  emojiPickerContainer: {
    backgroundColor: 'white',
    borderRadius: 50,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    minWidth: 320,
  },
  emojiTitle: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    padding: 8,
  },
  emojiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  emojiContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiItem: {
    padding: 2,
    borderRadius: 20,
    minWidth: 32,
    minHeight: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiItemSelected: {
    borderWidth: 2,
    borderColor: '#d3d3d3',
  },
  emojiText: {
    fontSize: 24,
    textAlign: 'center',
  },
});
