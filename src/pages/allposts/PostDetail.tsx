import React, {useEffect, useState, useRef} from 'react';
import {observer} from 'mobx-react-lite';
import {View, StyleSheet, Image, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Dimensions, SafeAreaView, Alert, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import {Colors} from '@/styles/colors';
import {useRoute, useNavigation} from '@react-navigation/native';
import {getMimeTypeFromPath} from '@/utils/fileUtils';
import {formatPostDateTime, normalizeImageUrl} from '@/utils/dateUtils';
import {getPostDetail, deleteSoftPost} from '@/apis';
import TrashIcon from '@/statics/icons/trash.svg';
import {MapPin, Flag} from 'phosphor-react-native';
import {accountStore} from '@/stores/accountStore';
import {friendsStore} from '@/stores/friendsStore';
import {Avatar} from '@/components/Avatar';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {sendPostDM} from '@/hooks/useComments';
import {showToast} from '@/stores/toastStore';
import {t} from '@/i18n';
import {categoryLabel} from '@/statics/data/modalData';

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
  // 서버가 게시물 상세 응답에 작성자 정보를 추가하면 바로 사용한다 (백엔드 확인 중)
  firstName?: string;
  profileImageUrl?: string;
}

interface RouteParams {
  postId: number;
}

export default observer(function PostDetail() {
  const route = useRoute();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const {postId} = route.params as RouteParams;
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 댓글 관련 상태
  const [commentText, setCommentText] = useState('');
  const [sendingComment, setSendingComment] = useState(false);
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
      setError(t('게시물을 불러오는데 실패했습니다.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCommentChange = (text: string) => {
    setCommentText(text);
  };

  // 댓글 대신 작성자에게 1:1 DM으로 보낸다 (useComments와 같은 흐름)
  const handleSendComment = async () => {
    const text = commentText.trim();
    if (!text || !post || sendingComment) {
      return;
    }
    if (post.userId === accountStore.userId) {
      showToast(t('내 게시물에는 메시지를 보낼 수 없어요.'));
      return;
    }
    setSendingComment(true);
    try {
      await sendPostDM(post.userId, post.id, text);
      setCommentText('');
      showToast(t('메시지를 보냈어요. 대화는 메시지 탭에서 이어갈 수 있어요.'));
    } catch {
      showToast(t('메시지 전송에 실패했습니다. 잠시 후 다시 시도해 주세요.'));
    } finally {
      setSendingComment(false);
    }
  };


  const handleDeletePost = (postId: number) => {
    Alert.alert(t('게시물 삭제'), t('정말로 이 게시물을 삭제하시겠습니까?'), [
      {text: t('취소'), style: 'cancel'},
      {
        text: t('삭제'),
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteSoftPost(postId);
            navigation.goBack();
            showToast(t('게시물을 삭제했어요. 메뉴의 최근 삭제된 게시물에서 복구할 수 있어요.'));
          } catch (error) {
            showToast(t('게시물 삭제에 실패했습니다. 다시 시도해주세요.'));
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
          <View style={styles.loadingContainer}>
            <AppText style={[styles.errorText, {color: theme.danger}]}>
              {error || t('게시물을 찾을 수 없습니다.')}
            </AppText>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const {date, time} = formatPostDateTime(post.content.createdAt);

  // 서버 상세 응답에 작성자 정보가 없어, 내 정보·친구 목록에서 찾는다 (서버가 주면 그 값을 우선)
  const isMine = post.userId === accountStore.userId;
  const friend = friendsStore.getFriend(post.userId);
  const authorName =
    post.firstName ||
    (isMine
      ? accountStore.myInfo?.firstName || accountStore.userInfo.firstName
      : friend?.firstName) ||
    '';
  const authorImage =
    post.profileImageUrl ||
    (isMine
      ? accountStore.myInfo?.imageUrl || accountStore.userProfile.profileImageUrl
      : friend?.imageUrl) ||
    '';

  const isVideoContent = (contentUrl: string): boolean => {
    const mimeType = getMimeTypeFromPath(contentUrl);
    return mimeType.startsWith('video/');
  };

  return (
    <SafeAreaView style={[styles.topSafeArea, {backgroundColor: theme.background}]}>
      <KeyboardAvoidingWrapper>
        <View style={[styles.container, {backgroundColor: theme.background}]}>
        <ScrollView
          style={[styles.container, {backgroundColor: theme.background}]}
          // 키보드가 떠 있어도 전송 버튼 등 다른 곳을 바로 누를 수 있게 한다
          keyboardShouldPersistTaps="handled">
          <View style={[styles.postContainer, {backgroundColor: theme.background}]}>
            <View style={styles.postHeader}>
              <View style={styles.userInfo}>
                {authorImage ? (
                  <Avatar uri={authorImage} size={40} style={styles.avatarSpacing} />
                ) : (
                  <View style={[styles.avatar, {backgroundColor: theme.inputBackground}]}>
                    <AppText style={[styles.avatarText, {color: theme.text}]}>
                      {authorName ? authorName.charAt(0) : '?'}
                    </AppText>
                  </View>
                )}
                <View style={styles.userDetails}>
                  <AppText style={[styles.username, {color: theme.text}]}>
                    {authorName || t('알 수 없는 사용자')}
                  </AppText>
                  <AppText style={[styles.postMeta, {color: theme.textSecondary}]}>
                    {date} {'>'} {time} {'>'} {post.categories.map(categoryLabel).join(', ')}
                  </AppText>
                </View>
              </View>
              {post.userId === accountStore.userId ? (
                <TouchableOpacity
                  style={styles.deleteButton}
                  accessibilityRole="button"
                  accessibilityLabel={t('게시물 삭제')}
                  onPress={() => handleDeletePost(post.id)}>
                  <TrashIcon width={20} height={20} color={theme.textSecondary} />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.deleteButton}
                  accessibilityRole="button"
                  accessibilityLabel={t('게시물 신고')}
                  onPress={() =>
                    navigation.navigate('Report', {targetType: 'POST', targetId: post.id})
                  }>
                  <Flag size={20} color={theme.textSecondary} />
                </TouchableOpacity>
              )}
            </View>

            {post.text && <AppText style={[styles.postText, {color: theme.text}]}>{post.text}</AppText>}

            {post.content.contentUrl && (
              <View style={styles.contentContainer}>
                {!isVideoContent(post.content.contentUrl) ? (
                  <Image
                    source={{uri: normalizeImageUrl(post.content.contentUrl)}}
                    style={styles.contentImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={[styles.videoPlaceholder, {backgroundColor: theme.inputBackground}]}>
                    <AppText style={[styles.videoText, {color: theme.textSecondary}]}>{t('동영상')}</AppText>
                  </View>
                )}
              </View>
            )}

            {post.location.locationName && (
              <View style={styles.locationRow}>
                <MapPin size={12} color={theme.textSecondary} weight="fill" />
                <AppText style={[styles.location, {color: theme.textSecondary}]}>
                  {post.location.locationName}
                </AppText>
              </View>
            )}

            <View style={[styles.interactionContainer, {borderTopColor: theme.border}]}>
              <View style={[styles.inputContainer, {backgroundColor: theme.inputBackground}]}>
                <TextInput
                  ref={inputRef}
                  style={[styles.textInput, {color: theme.text}]}
                  placeholder={t('메시지 보내기..')}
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
                  <SendIcon width={20} height={20} color={theme.text} />
                </TouchableOpacity> */}
              </View>
            </View>
          </View>
        </ScrollView>
        </View>
      </KeyboardAvoidingWrapper>
    </SafeAreaView>
  );
});

const styles = StyleSheet.create({
  topSafeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
  },
  postContainer: {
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
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  avatarSpacing: {
    marginRight: 12,
  },
  userDetails: {
    // flex: 1,
  },
  username: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  postMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  postText: {
    fontSize: 14,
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
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoText: {
    fontSize: 16,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 12,
  },
  location: {
    fontSize: 12,
  },
  interactionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 40,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  textInput: {
    flex: 1,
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
