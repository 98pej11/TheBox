import React from 'react';
import {View, TouchableOpacity, StyleSheet, Image, TextInput, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import {observer} from 'mobx-react-lite';
import {Colors} from '@/styles/colors';
import {FeedPost} from '@/types/feedTypes';
import {formatPostDateTime, normalizeImageUrl} from '@/utils/dateUtils';
import MessageIcon from '@/statics/icons/Feed/message.svg';
import MessageFilledIcon from '@/statics/icons/Feed/message_filled.svg';
import SendIcon from '@/statics/icons/Feed/send.svg';
import {MapPin} from 'phosphor-react-native';

const INTERACTION_HEIGHT = 64;
// 사진을 화면 끝까지 붙이지 않고 양옆에 여백을 준다 (카드처럼 보이게)
const CARD_MARGIN = 12;

interface UserColor {
  bg: string;
  text: string;
}

interface PostItemProps {
  post: FeedPost;
  pageHeight: number;
  userColor: UserColor;
  userName: string;
  profileImageUrl?: string | null;
  commentText: string;
  onCommentChange: (text: string) => void;
  onSendComment: () => void;
  onEmojiButtonPress: () => void;
  emojiButtonRef: (ref: any) => void;
  inputRef: (ref: any) => void;
}

const PostItem: React.FC<PostItemProps> = ({
  post,
  pageHeight,
  userColor,
  userName,
  profileImageUrl,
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
  const hasText = Boolean(post.text);
  const hasLocation = Boolean(post.locationName);
  const {date} = formatPostDateTime(post.createdAt);

  return (
    <View style={{height: pageHeight}}>
      {/* 이미지 영역 */}
      <View style={[styles.imageArea, {height: imageHeight}]}>
        {post.contentUrl ? (
          <Image
            source={{uri: normalizeImageUrl(post.contentUrl)}}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.image, {backgroundColor: theme.inputBackground}]} />
        )}

        {/* 사용자 정보 오버레이 — 좌상단 */}
        <View style={styles.userOverlay}>
          {profileImageUrl ? (
            <Image
              source={{uri: normalizeImageUrl(profileImageUrl)}}
              style={styles.avatar}
            />
          ) : (
            <View style={[styles.avatar, {backgroundColor: userColor.bg}]}>
              <AppText style={[styles.avatarText, {color: userColor.text}]}>
                {userName.charAt(0)}
              </AppText>
            </View>
          )}
          <View>
            <AppText style={styles.overlayName}>{userName}</AppText>
            <AppText style={styles.overlayDate}>{date}</AppText>
          </View>
        </View>

        {/* 텍스트 + 위치 오버레이 — 하단 */}
        {(hasText || hasLocation) && (
          <View style={styles.bottomOverlay}>
            {hasText && (
              <AppText style={styles.postText} numberOfLines={2}>
                {post.text}
              </AppText>
            )}
            {hasLocation && (
              <View style={styles.locationRow}>
                <MapPin size={12} color="rgba(255,255,255,0.85)" weight="fill" />
                <AppText style={styles.locationText}>{post.locationName}</AppText>
              </View>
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
          {post.hasReactions ? (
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
    position: 'relative',
    marginHorizontal: CARD_MARGIN,
    borderRadius: 20,
    // 라운드 밖으로 삐져나오는 이미지·오버레이를 잘라낸다
    overflow: 'hidden',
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
    zIndex: 2,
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
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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

export default observer(PostItem);
