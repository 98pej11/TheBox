import React, {useState, useEffect, useRef} from 'react';
import {observer} from 'mobx-react-lite';
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  Dimensions,
  SafeAreaView,
  TextInput,
  Alert,
  Keyboard,
  Modal,
} from 'react-native';
import postStore from '@/stores/postStore';
import {Post} from '@/types/postTypes';
import LogoIcon from '@/statics/icons/Feed/logo.svg';
import NoticeIcon from '@/statics/icons/Feed/notice.svg';
import SearchIcon from '@/statics/icons/Feed/search.svg';
import SendIcon from '@/statics/icons/Feed/send.svg';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';
import {getMimeTypeFromPath} from '@/utils/fileUtils';
// import EmojiPicker from '@/components/EmojiPicker';
import MessageIcon from '@/statics/icons/Feed/message.svg';
import MessageFilledIcon from '@/statics/icons/Feed/message_filled.svg';
import Footer from '@/components/Footer';

const {width} = Dimensions.get('window');

export default observer(function AllPosts() {
  const [refreshing, setRefreshing] = useState(false);
  const [isEmojiSelectorOpen, setIsEmojiSelectorOpen] = useState(false);
  const [currentPostId, setCurrentPostId] = useState<number | null>(null);
  const [selectedEmojis, setSelectedEmojis] = useState<{[key: number]: string}>(
    {},
  );
  const [commentTexts, setCommentTexts] = useState<{[key: number]: string}>({});
  const [emojiButtonLayout, setEmojiButtonLayout] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const flatListRef = useRef<FlatList>(null);
  const inputRefs = useRef<{[key: number]: TextInput}>({});
  const emojiButtonRefs = useRef<{[key: number]: any}>({});

  useEffect(() => {
    postStore.fetchAllPosts();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await postStore.fetchAllPosts();
    setRefreshing(false);
  };

  const loadMore = () => {
    if (postStore.next && !postStore.isLoadingMore) {
      postStore.fetchMoreAllPosts();
    }
  };

  // 이모지 버튼 클릭 시 - 해당 게시물 ID 저장하고 위치 측정 후 모달 열기
  const handleEmojiButtonPress = (postId: number) => {
    const buttonRef = emojiButtonRefs.current[postId];
    if (buttonRef) {
      buttonRef.measure(
        (x: any, y: any, width: any, height: any, pageX: any, pageY: any) => {
          setEmojiButtonLayout({
            x: pageX,
            y: pageY,
            width,
            height,
          });
          setCurrentPostId(postId);
          setIsEmojiSelectorOpen(true);
        },
      );
    }
  };

  // 이모지 선택 시 - 현재 게시물에만 적용
  const handleEmojiPick = (emoji: string): void => {
    if (currentPostId !== null) {
      setSelectedEmojis(prev => ({
        ...prev,
        [currentPostId]: emoji,
      }));
    }
    setIsEmojiSelectorOpen(false);
    setCurrentPostId(null);
  };

  // 이모지 선택기 닫기
  const handleEmojiSelectorClose = () => {
    setIsEmojiSelectorOpen(false);
    setCurrentPostId(null);
    setEmojiButtonLayout(null);
  };

  const handleCommentChange = (postId: number, text: string) => {
    setCommentTexts(prev => ({
      ...prev,
      [postId]: text,
    }));
  };

  const handleSendComment = async (postId: number) => {
    const commentText = commentTexts[postId];
    if (!commentText || commentText.trim() === '') {
      Alert.alert('알림', '댓글을 입력해주세요.');
      return;
    }

    try {
      Alert.alert('성공', '댓글이 전송되었습니다.');
      setCommentTexts(prev => ({
        ...prev,
        [postId]: '',
      }));
      Keyboard.dismiss();
    } catch (error) {
      Alert.alert('오류', '댓글 전송에 실패했습니다.');
    }
  };

  const isVideoContent = (contentUrl: string): boolean => {
    const mimeType = getMimeTypeFromPath(contentUrl);
    return mimeType.startsWith('video/');
  };

  const renderPost = ({item}: {item: Post}) => (
    <View style={styles.postContainer}>
      <View style={styles.postHeader}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {item.userId.toString().charAt(0)}
            </Text>
          </View>
          <View style={styles.userDetails}>
            <Text style={styles.username}>{item.userId}</Text>
            <Text style={styles.postMeta}>
              {item.content.date} {'>'} {item.content.time} {'>'}{' '}
              {item.categories.join(', ')}
            </Text>
          </View>
        </View>
      </View>

      {item.text && <Text style={styles.postText}>{item.text}</Text>}

      {item.content.contentUrl && (
        <View style={styles.contentContainer}>
          {!isVideoContent(item.content.contentUrl) ? (
            <Image
              source={{uri: item.content.contentUrl}}
              style={styles.contentImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.videoPlaceholder}>
              <Text style={styles.videoText}>Video Content</Text>
            </View>
          )}
        </View>
      )}

      {item.location.locationName && (
        <Text style={styles.location}>📍 {item.location.locationName}</Text>
      )}

      <View style={styles.interactionContainer}>
        <TouchableOpacity
          ref={ref => {
            if (ref) emojiButtonRefs.current[item.id] = ref;
          }}
          onPress={() => handleEmojiButtonPress(item.id)}>
          {/* hasReactions 값에 따라서만 아이콘 결정 */}
          <View style={styles.messageIconContainer}>
            {item.hasReactions ? (
              <MessageFilledIcon width={20} height={20} />
            ) : (
              <MessageIcon width={20} height={20} />
            )}
          </View>
        </TouchableOpacity>

        <View style={styles.inputContainer}>
          <TextInput
            ref={ref => {
              if (ref) inputRefs.current[item.id] = ref;
            }}
            style={styles.textInput}
            placeholder="send message.."
            placeholderTextColor="#999"
            value={commentTexts[item.id] || ''}
            onChangeText={text => handleCommentChange(item.id, text)}
            multiline
            maxLength={500}
            returnKeyType="send"
            onSubmitEditing={() => handleSendComment(item.id)}
          />
          <TouchableOpacity
            style={styles.sendButton}
            onPress={() => handleSendComment(item.id)}>
            <SendIcon width={20} height={20} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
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

        {/* 커스텀 위치 이모지 피커 */}
        <Modal
          visible={isEmojiSelectorOpen}
          transparent={true}
          animationType="fade"
          onRequestClose={handleEmojiSelectorClose}>
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={handleEmojiSelectorClose}>
            {emojiButtonLayout && (
              <View
                style={[
                  styles.emojiPickerContainer,
                  {
                    position: 'absolute',
                    left: Math.max(10, emojiButtonLayout.x - 80), // 화면 왼쪽 끝에서 최소 10px 떨어지게
                    top: Math.max(50, emojiButtonLayout.y - 110), // 화면 위쪽 끝에서 최소 50px 떨어지게
                  },
                ]}>
                <Text style={styles.emojiTitle}>Send Reaction</Text>
                <View style={styles.emojiRow}>
                  {['❤️', '😂', '😮', '😢', '😠', '👍'].map((emoji, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.emojiItem}
                      onPress={() => handleEmojiPick(emoji)}>
                      <Text style={styles.emojiText}>{emoji}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
          </TouchableOpacity>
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
  container: {
    flex: 1,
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
  postContainer: {
    backgroundColor: '#fff',
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E1E1E1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  userDetails: {
    flex: 1,
  },
  username: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  postMeta: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  postText: {
    fontSize: 14,
    color: '#000',
    marginBottom: 12,
    lineHeight: 20,
  },
  contentContainer: {
    marginBottom: 12,
  },
  contentImage: {
    width: width - 32,
    height: ((width - 32) * 4) / 3,
    borderRadius: 8,
  },
  videoPlaceholder: {
    width: width - 32,
    height: ((width - 32) * 4) / 3,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoText: {
    fontSize: 16,
    color: '#666',
  },
  location: {
    fontSize: 12,
    color: '#666',
    marginBottom: 12,
  },
  interactionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  emojiButton: {
    fontSize: 20,
    marginRight: 12,
    padding: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 40,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  textInput: {
    flex: 1,
    color: '#000',
    fontSize: 14,
    paddingVertical: 0,
    maxHeight: 100,
  },
  sendButton: {
    marginLeft: 8,
    padding: 4,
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
  messageIconContainer: {
    padding: 4, // 아이콘 주변에 4px 여백
    marginRight: 12, // 오른쪽에 12px 간격 (텍스트 입력창과의 거리)
    justifyContent: 'center', // 세로 중앙 정렬
    alignItems: 'center', // 가로 중앙 정렬
    minWidth: 28, // 최소 너비 28px (터치 영역 확보)
    minHeight: 28, // 최소 높이 28px (터치 영역 확보)
  },
});
