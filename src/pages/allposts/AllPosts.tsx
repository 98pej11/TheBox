import React, {useState, useEffect, useRef} from 'react';
import {observer} from 'mobx-react-lite';
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  SafeAreaView,
  Modal,
  TouchableWithoutFeedback,
  useColorScheme,
  Keyboard,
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

// 이모지 옵션 배열 (상수로 분리 가능)
const EMOJI_OPTIONS = [
  {emoji: '❤️', iconType: 1},
  {emoji: '😊', iconType: 2},
  {emoji: '🥳', iconType: 3},
  {emoji: '😮', iconType: 4},
  {emoji: '😍', iconType: 5},
  {emoji: '🥲', iconType: 6},
];

export default observer(function AllPosts() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [refreshing, setRefreshing] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  // 커스텀 훅들 사용
  const comments = useComments();
  const emojiReactions = useEmojiReactions();
  const scrollOffsetRef = useRef(0);

  useEffect(() => {
    const sub = Keyboard.addListener('keyboardWillShow', (e) => {
      const keyboardHeight = e.endCoordinates.height;
      flatListRef.current?.scrollToOffset({
        offset: scrollOffsetRef.current + keyboardHeight,
        animated: true,
      });
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    postStore.fetchAllPosts();
  }, []);

  /** 새로고침 */
  const onRefresh = async () => {
    setRefreshing(true);
    await postStore.fetchAllPosts();
    setRefreshing(false);
  };

  /** 무한스크롤 */
  const loadMore = () => {
    if (postStore.next && !postStore.isLoadingMore) {
      postStore.fetchMoreAllPosts();
    }
  };

  const renderPost = ({item}: {item: Post}) => (
    <PostItem
      item={item}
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

  const renderFooter = () => {
    if (!postStore.isLoadingMore) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color="#666" />
      </View>
    );
  };

  if (postStore.isLoading && !postStore.posts.length) {
    return (
      <View style={[styles.topSafeArea, {backgroundColor: theme.background}]}>
        <SafeAreaView
          style={[styles.topOnly, {backgroundColor: theme.background}]}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.text} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.topSafeArea, {backgroundColor: theme.background}]}>
      <SafeAreaView
        style={[styles.topOnly, {backgroundColor: theme.background}]}
      />
      {/* Header */}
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

      {/* Posts List */}
      <FlatList
        ref={flatListRef}
        data={postStore.posts}
        renderItem={renderPost}
        keyExtractor={item => item.id.toString()}
        refreshing={refreshing}
        onRefresh={onRefresh}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: 100}}
        keyboardShouldPersistTaps="handled"
        onScroll={e => {
          scrollOffsetRef.current = e.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={16}
        keyboardDismissMode="interactive"
      />

      <Footer />

      {/* 통합된 이모지 반응 모달 (반응 보내기 + 통계) */}
        <Modal
          visible={emojiReactions.isReactionStatsOpen}
          transparent={true}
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
                  {EMOJI_OPTIONS.map((item, index) => {
                    // 통계 데이터 가져오기
                    const reactionData = postStore.reactionStat?.reactions.find(
                      reaction => reaction.iconType === item.iconType,
                    );
                    const count = reactionData?.count || 0;
                    const isMine = reactionData?.isMine || false;

                    return (
                      <View key={index} style={styles.emojiContainer}>
                        <TouchableOpacity
                          style={[
                            styles.emojiItem,
                            isMine && styles.emojiItemSelected, // isMine이 true일 때만 선택 표시
                          ]}
                          onPress={() => {
                            emojiReactions.handleEmojiPick(
                              item.emoji,
                              item.iconType,
                            );
                          }}>
                          <Text style={styles.emojiText}>{item.emoji}</Text>
                        </TouchableOpacity>
                        <Text style={styles.emojiCount}>{count}</Text>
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
  topSafeArea: {
    flex: 1,
  },
  topOnly: {},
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  emojiPickerContainer: {
    backgroundColor: 'white',
    borderRadius: 50,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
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
  emojiCount: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
  },
});
