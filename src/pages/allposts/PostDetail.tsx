import React, {useEffect, useState, useRef} from 'react';
import {observer} from 'mobx-react-lite';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Dimensions,
  SafeAreaView,
  Alert,
  useColorScheme,
} from 'react-native';
import {Colors} from '@/styles/colors';
import {useRoute, useNavigation} from '@react-navigation/native';
import {accountStore} from '@/stores/accountStore';
import {getMimeTypeFromPath} from '@/utils/fileUtils';
import {getPostDetail} from '@/apis/getPostDetail';
import TrashIcon from '@/statics/icons/trash.svg';
import {deleteSoftPost} from '@/apis/deleteSoftPost';

const {width} = Dimensions.get('window');

interface Post {
  id: number;
  userId: number;
  content: {
    contentType: string;
    contentUrl: string;
    createdAt: string;
  };
  location: {
    locationName: string;
    latitude: number;
    longitude: number;
  };
  text: string;
  tagIds: number[];
  categories: string[];
}

interface RouteParams {
  postId: number;
}

export default observer(function PostDetail() {
  const route = useRoute();
  const navigation = useNavigation();
  const {postId} = route.params as RouteParams;
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 댓글 관련 상태
  const [commentText, setCommentText] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    fetchPostDetail();
  }, [postId]);

  const fetchPostDetail = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const postData = await getPostDetail(postId);
      setPost(postData);
    } catch (err) {
      setError('게시물을 불러오는데 실패했습니다.');
      console.error('Error fetching post detail:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handlePick = (emoji: string) => {
    setSelectedEmoji(emoji);
    setIsOpen(false);
  };

  const handleCommentChange = (text: string) => {
    setCommentText(text);
  };

  const handleSendComment = () => {
    if (commentText.trim()) {
      // 댓글 전송 로직 구현
      console.log('Sending comment:', commentText);
      setCommentText('');
    }
  };

  const formatDateTime = (createdAt: string) => {
    const date = new Date(createdAt);
    const dateStr = date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const timeStr = date.toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    return {date: dateStr, time: timeStr};
  };

  const handleDeletePost = (postId: number) => {
    console.log(postId);
    Alert.alert('게시물 삭제', '정말로 이 게시물을 삭제하시겠습니까?', [
      {text: '취소', style: 'cancel'},
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteSoftPost(postId);
            Alert.alert('삭제 완료', '게시물이 삭제되었습니다.', [
              {
                text: '확인',
                onPress: () => navigation.goBack(), // 삭제 후 이전 화면으로 돌아가기
              },
            ]);
          } catch (error) {
            console.error('Error deleting post:', error);
            Alert.alert(
              '삭제 실패',
              '게시물 삭제에 실패했습니다. 다시 시도해주세요.',
            );
          }
        },
      },
    ]);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.topSafeArea, {backgroundColor: theme.background}]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.text} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !post) {
    return (
      <SafeAreaView style={[styles.topSafeArea, {backgroundColor: theme.background}]}>
        <View style={[styles.container, {backgroundColor: theme.background}]}>
          <View style={[styles.header, {backgroundColor: theme.background}]}>
            <TouchableOpacity onPress={handleBack}>
              <Text style={[styles.backButton, {color: theme.text}]}>← 뒤로</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.loadingContainer}>
            <Text style={styles.errorText}>
              {error || '게시물을 찾을 수 없습니다.'}
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const {date, time} = formatDateTime(post.content.createdAt);

  const isVideoContent = (contentUrl: string): boolean => {
    const mimeType = getMimeTypeFromPath(contentUrl);
    return mimeType.startsWith('video/');
  };

  return (
    <SafeAreaView style={[styles.topSafeArea, {backgroundColor: theme.background}]}>
      <View style={[styles.container, {backgroundColor: theme.background}]}>
        <ScrollView style={[styles.container, {backgroundColor: theme.background}]}>
          <View style={[styles.postContainer, {backgroundColor: theme.background}]}>
            <View style={styles.postHeader}>
              <View style={styles.userInfo}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {post.userId.toString().charAt(0)}
                  </Text>
                </View>
                <View style={styles.userDetails}>
                  <Text style={[styles.username, {color: theme.text}]}>{post.userId}</Text>
                  <Text style={[styles.postMeta, {color: theme.textSecondary}]}>
                    {date} {'>'} {time} {'>'} {post.categories.join(', ')}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDeletePost(post.id)}>
                <TrashIcon width={20} height={20} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>

            {post.text && <Text style={[styles.postText, {color: theme.text}]}>{post.text}</Text>}

            {post.content.contentUrl && (
              <View style={styles.contentContainer}>
                {!isVideoContent(post.content.contentUrl) ? (
                  <Image
                    source={{uri: post.content.contentUrl}}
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

            {post.location.locationName && (
              <Text style={[styles.location, {color: theme.textSecondary}]}>
                📍 {post.location.locationName}
              </Text>
            )}

            <View style={[styles.interactionContainer, {borderTopColor: theme.border}]}>
              <TouchableOpacity onPress={() => setIsOpen(true)}>
                <Text style={styles.emojiButton}>{selectedEmoji || '❔'}</Text>
              </TouchableOpacity>

              <View style={[styles.inputContainer, {backgroundColor: colorScheme === 'dark' ? '#262626' : '#f5f5f5'}]}>
                <TextInput
                  ref={inputRef}
                  style={[styles.textInput, {color: theme.text}]}
                  placeholder="send message.."
                  placeholderTextColor={theme.textSecondary}
                  value={commentText}
                  onChangeText={handleCommentChange}
                  multiline
                  maxLength={500}
                  returnKeyType="send"
                  onSubmitEditing={handleSendComment}
                />
                {/* <TouchableOpacity
                  style={styles.sendButton}
                  onPress={handleSendComment}>
                  <SendIcon width={20} height={20} />
                </TouchableOpacity> */}
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
});

const styles = StyleSheet.create({
  topSafeArea: {
    flex: 1,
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
  backButton: {
    fontSize: 16,
    color: '#007AFF',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: 'red',
    textAlign: 'center',
  },
  postContainer: {
    backgroundColor: '#fff',
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    // flex: 1,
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
  deleteButton: {
    padding: 8,
  },
});
