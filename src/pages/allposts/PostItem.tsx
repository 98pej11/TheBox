import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
  TextInput,
  useColorScheme,
} from 'react-native';
import {Colors} from '@/styles/colors';
import {Post} from '@/types/postTypes';
import {getMimeTypeFromPath} from '@/utils/fileUtils';
import MessageIcon from '@/statics/icons/Feed/message.svg';
import MessageFilledIcon from '@/statics/icons/Feed/message_filled.svg';
import SendIcon from '@/statics/icons/Feed/send.svg';

const {width} = Dimensions.get('window');

interface PostItemProps {
  item: Post;
  commentText: string;
  onCommentChange: (text: string) => void;
  onSendComment: () => void;
  onEmojiButtonPress: () => void;
  emojiButtonRef: (ref: any) => void;
  inputRef: (ref: any) => void;
}

const PostItem: React.FC<PostItemProps> = ({
  item,
  commentText,
  onCommentChange,
  onSendComment,
  onEmojiButtonPress,
  emojiButtonRef,
  inputRef,
}) => {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const isVideoContent = (contentUrl: string): boolean => {
    const mimeType = getMimeTypeFromPath(contentUrl);
    return mimeType.startsWith('video/');
  };

  return (
    <View style={[styles.postContainer, {backgroundColor: theme.background}]}>
      <View style={styles.postHeader}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {item.userId.toString().charAt(0)}
            </Text>
          </View>
          <View style={styles.userDetails}>
            <Text style={[styles.username, {color: theme.text}]}>{item.userId}</Text>
            <Text style={[styles.postMeta, {color: theme.textSecondary}]}>
              {item.content.date} {'>'} {item.content.time} {'>'}{' '}
              {item.categories.join(', ')}
            </Text>
          </View>
        </View>
      </View>

      {item.text && <Text style={[styles.postText, {color: theme.text}]}>{item.text}</Text>}

      {item.content.contentUrl && (
        <View style={styles.contentContainer}>
          {!isVideoContent(item.content.contentUrl) ? (
            <>
              <Image
                source={{
                  uri: item.content.contentUrl,
                }}
                style={styles.contentImage}
                resizeMode="cover" // 🔥 주석 해제해보세요
                onLoad={() =>
                  console.log('✅ 이미지 로드 성공:', item.content.contentUrl)
                }
                onError={error => {
                  console.log('❌ 이미지 로드 실패 상세 정보:');
                  console.log('URL:', item.content.contentUrl);
                  console.log(
                    'Error:',
                    JSON.stringify(error.nativeEvent, null, 2),
                  );
                  console.log('Error code:', error.nativeEvent?.error);
                  // console.log('Error message:', error.nativeEvent?.message);
                }}
                onLoadStart={() =>
                  console.log('🔄 이미지 로드 시작:', item.content.contentUrl)
                }
                onLoadEnd={() => console.log('🏁 이미지 로드 완료')}
              />
            </>
          ) : (
            <View style={styles.videoPlaceholder}>
              <Text style={styles.videoText}>Video Content</Text>
            </View>
          )}
        </View>
      )}

      {item.location.locationName && (
        <Text style={[styles.location, {color: theme.textSecondary}]}>📍 {item.location.locationName}</Text>
      )}

      <View style={[styles.interactionContainer, {borderTopColor: theme.border}]}>
        <TouchableOpacity
          ref={emojiButtonRef}
          onPress={onEmojiButtonPress}
          delayLongPress={200}>
          <View style={styles.messageIconContainer}>
            {item.hasReactions ? (
              <MessageFilledIcon width={22} height={22} color={theme.text} />
            ) : (
              <MessageIcon width={22} height={22} color={theme.text} />
            )}
          </View>
        </TouchableOpacity>

        <View style={[styles.inputContainer, {backgroundColor: colorScheme === 'dark' ? '#262626' : '#f5f5f5'}]}>
          <TextInput
            ref={inputRef}
            style={[styles.textInput, {color: theme.text}]}
            placeholder="send message.."
            placeholderTextColor={theme.textSecondary}
            value={commentText}
            onChangeText={onCommentChange}
            multiline
            maxLength={500}
            returnKeyType="send"
            onSubmitEditing={onSendComment}
          />
          <TouchableOpacity style={styles.sendButton} onPress={onSendComment}>
            <SendIcon width={20} height={20} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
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
  messageIconContainer: {
    paddingLeft: 4,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 28,
    minHeight: 28,
  },
});

export default PostItem;
