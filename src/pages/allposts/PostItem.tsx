import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  TextInput,
  useColorScheme,
} from 'react-native';
import {Colors} from '@/styles/colors';
import {Post} from '@/types/postTypes';
import {formatPostDateTime, normalizeImageUrl} from '@/utils/dateUtils';
import MessageIcon from '@/statics/icons/Feed/message.svg';
import MessageFilledIcon from '@/statics/icons/Feed/message_filled.svg';
import SendIcon from '@/statics/icons/Feed/send.svg';

const INTERACTION_HEIGHT = 64;

interface UserColor {
  bg: string;
  text: string;
}

interface PostItemProps {
  item: Post;
  pageHeight: number;
  userColor: UserColor;
  userName: string;
  commentText: string;
  onCommentChange: (text: string) => void;
  onSendComment: () => void;
  onEmojiButtonPress: () => void;
  emojiButtonRef: (ref: any) => void;
  inputRef: (ref: any) => void;
}

const PostItem: React.FC<PostItemProps> = ({
  item,
  pageHeight,
  userColor,
  userName,
  commentText,
  onCommentChange,
  onSendComment,
  onEmojiButtonPress,
  emojiButtonRef,
  inputRef,
}) => {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const imageHeight = pageHeight - INTERACTION_HEIGHT;
  const hasText = Boolean(item.text);
  const hasLocation = Boolean(item.location?.locationName);
  const {date} = formatPostDateTime(item.content.createdAt);

  return (
    <View style={{height: pageHeight}}>
      {/* 이미지 영역 */}
      <View style={[styles.imageArea, {height: imageHeight}]}>
        {item.content.contentUrl ? (
          <Image
            source={{uri: normalizeImageUrl(item.content.contentUrl)}}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.image, {backgroundColor: theme.inputBackground}]} />
        )}

        {/* 사용자 정보 오버레이 — 좌상단 */}
        <View style={styles.userOverlay}>
          <View style={[styles.avatar, {backgroundColor: userColor.bg}]}>
            <Text style={[styles.avatarText, {color: userColor.text}]}>
              {userName.charAt(0)}
            </Text>
          </View>
          <View>
            <Text style={styles.overlayName}>{userName}</Text>
            <Text style={styles.overlayDate}>{date}</Text>
          </View>
        </View>

        {/* 텍스트 + 위치 오버레이 — 하단 */}
        {(hasText || hasLocation) && (
          <View style={styles.bottomOverlay}>
            {hasText && (
              <Text style={styles.postText} numberOfLines={2}>
                {item.text}
              </Text>
            )}
            {hasLocation && (
              <Text style={styles.locationText}>
                📍 {item.location.locationName}
              </Text>
            )}
          </View>
        )}
      </View>

      {/* 인터랙션 바 */}
      <View
        style={[
          styles.interactionRow,
          {
            height: INTERACTION_HEIGHT,
            backgroundColor: theme.background,
            borderTopColor: theme.border,
          },
        ]}>
        <TouchableOpacity
          ref={emojiButtonRef}
          onPress={onEmojiButtonPress}
          style={styles.emojiButton}>
          {item.hasReactions ? (
            <MessageFilledIcon width={22} height={22} color={theme.text} />
          ) : (
            <MessageIcon width={22} height={22} color={theme.text} />
          )}
        </TouchableOpacity>
        <View
          style={[
            styles.inputContainer,
            {backgroundColor: colorScheme === 'dark' ? '#262626' : '#f5f5f5'},
          ]}>
          <TextInput
            ref={inputRef}
            style={[styles.textInput, {color: theme.text}]}
            placeholder="send message.."
            placeholderTextColor={theme.textSecondary}
            value={commentText}
            onChangeText={onCommentChange}
            returnKeyType="send"
            onSubmitEditing={onSendComment}
          />
          <TouchableOpacity onPress={onSendComment} style={styles.sendButton}>
            <SendIcon width={18} height={18} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  imageArea: {
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  userOverlay: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.38)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
    gap: 8,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 13,
    fontWeight: '700',
  },
  overlayName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  overlayDate: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 1,
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.42)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 4,
  },
  postText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#fff',
    lineHeight: 20,
  },
  locationText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
  },
  interactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  emojiButton: {
    padding: 4,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    gap: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 0,
  },
  sendButton: {
    padding: 2,
  },
});

export default PostItem;
