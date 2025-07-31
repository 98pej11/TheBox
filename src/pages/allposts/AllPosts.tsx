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
} from 'react-native';
import postStore from '@/stores/postStore';
import {Post} from '@/types/postTypes';
import LogoIcon from '@/statics/icons/Feed/logo.svg';
import NoticeIcon from '@/statics/icons/Feed/notice.svg';
import SearchIcon from '@/statics/icons/Feed/search.svg';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';
import Footer from '@/components/Footer';
import PostItem from './PostItem';
import {useComments} from '@/hooks/useComments';
import {useEmojiReactions} from '@/hooks/useEmojiReactions';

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
  const [refreshing, setRefreshing] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  // 커스텀 훅들 사용
  const comments = useComments();
  const emojiReactions = useEmojiReactions();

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
      onEmojiButtonLongPress={() =>
        emojiReactions.handleEmojiButtonLongPress(item.id)
      }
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
      <View style={styles.topSafeArea}>
        <SafeAreaView style={styles.topOnly} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.topSafeArea}>
      <SafeAreaView style={styles.topOnly} />
      <KeyboardAvoidingWrapper>
        {/* Header */}
        <View style={styles.header}>
          <LogoIcon />
          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.iconButton}>
              <SearchIcon />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}>
              <NoticeIcon />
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
        />

        <Footer />

        {/* 이모지 선택 모달 (짧게 누르기) */}
        <Modal
          visible={emojiReactions.isEmojiSelectorOpen}
          transparent={true}
          animationType="fade"
          onRequestClose={emojiReactions.handleEmojiSelectorClose}>
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={emojiReactions.handleEmojiSelectorClose}>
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
                  {EMOJI_OPTIONS.map((item, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.emojiItem}
                      onPress={() =>
                        emojiReactions.handleEmojiPick(
                          item.emoji,
                          item.iconType,
                        )
                      }>
                      <Text style={styles.emojiText}>{item.emoji}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
          </TouchableOpacity>
        </Modal>

        <Modal
          visible={emojiReactions.isReactionStatsOpen}
          transparent={true}
          animationType="fade"
          onRequestClose={emojiReactions.closeReactionStatsModal}>
          <TouchableWithoutFeedback
            onPress={emojiReactions.closeReactionStatsModal}>
            <View style={styles.statsModalOverlay}>
              <View style={styles.statsModalContent}>
                <View style={styles.statsModalHeader}>
                  <Text style={styles.statsModalTitle}>Reaction Stat</Text>
                </View>

                {emojiReactions.isLoadingStats ? (
                  <View style={styles.statsLoadingContainer}>
                    <ActivityIndicator size="large" color="#000" />
                    <Text style={styles.statsLoadingText}>로딩 중...</Text>
                  </View>
                ) : postStore.reactionStat?.hasReactions ? (
                  <View style={styles.statsListContainer}>
                    {EMOJI_OPTIONS.map(emojiOption => {
                      const reactionData =
                        postStore.reactionStat?.reactions.find(
                          reaction =>
                            reaction.iconType === emojiOption.iconType,
                        );

                      if (!reactionData || reactionData.count === 0) {
                        return null;
                      }

                      return (
                        <View
                          key={emojiOption.iconType}
                          style={styles.reactionStatItem}>
                          <Text style={styles.reactionStatEmoji}>
                            {emojiOption.emoji}
                          </Text>
                          <Text style={styles.reactionStatText}>
                            {reactionData.count}개
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                ) : (
                  <View style={styles.noReactionsContainer}>
                    <Text style={styles.noReactionsText}>
                      아직 반응이 없습니다
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      </KeyboardAvoidingWrapper>
    </View>
  );
});

const styles = StyleSheet.create({
  topSafeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  topOnly: {
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#fff',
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
    borderRadius: 40,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    minWidth: 280,
  },
  emojiTitle: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    padding: 5,
  },
  emojiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  emojiItem: {
    padding: 8,
    borderRadius: 25,
    minWidth: 36,
    minHeight: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiText: {
    fontSize: 28,
    textAlign: 'center',
  },
  statsModalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  statsModalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    marginHorizontal: 40,
    maxWidth: 300,
    width: '80%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statsModalHeader: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#cecece',
  },
  statsModalTitle: {
    fontSize: 14,
    fontWeight: 'regular',
    textAlign: 'center',
    color: '#000',
  },
  statsLoadingContainer: {
    paddingVertical: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  statsLoadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  statsListContainer: {
    paddingHorizontal: 20,
  },
  reactionStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#cecece',
    paddingVertical: 20,
  },
  reactionStatEmoji: {
    fontSize: 20,
    marginLeft: 20,
  },
  reactionStatText: {
    fontSize: 14,
    fontWeight: 'regular',
    color: '#000',
  },
  noReactionsContainer: {
    paddingVertical: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  noReactionsText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  statsModalCancelContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    marginHorizontal: 20,
    marginBottom: 100,
  },
  statsModalCancelText: {
    fontSize: 14,
    fontWeight: 'regular',
    textAlign: 'center',
    paddingVertical: 20,
    color: '#ff0000',
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#666',
  },

  reactionStatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 80,
  },

  reactionStatCount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
});
