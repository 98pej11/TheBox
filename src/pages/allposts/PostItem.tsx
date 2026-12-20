import React, {useEffect, useRef} from 'react';
import {View, TouchableOpacity, StyleSheet, Image, TextInput, Animated, Keyboard, Dimensions, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import {observer} from 'mobx-react-lite';
import {Colors, StaticColors} from '@/styles/colors';
import {FeedPost} from '@/types/feedTypes';
import {formatPostDateTime, normalizeImageUrl} from '@/utils/dateUtils';
import MessageIcon from '@/statics/icons/Feed/message.svg';
import MessageFilledIcon from '@/statics/icons/Feed/message_filled.svg';
import SendIcon from '@/statics/icons/Feed/send.svg';
import {MapPin} from 'phosphor-react-native';
import {Avatar} from '@/components/Avatar';
import {t} from '@/i18n';

const INTERACTION_HEIGHT = 64;
// 사진을 화면 끝까지 붙이지 않고 양옆에 여백을 준다 (카드처럼 보이게)
const CARD_MARGIN = 12;

interface PostItemProps {
  post: FeedPost;
  pageHeight: number;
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

  // 입력창이 키보드에 가려지지 않게, 이 카드의 입력창에 포커스된 동안
  // 카드 전체를 겹치는 만큼 위로 밀어 올린다. 페이징 FlatList 전체를
  // KeyboardAvoidingView로 감싸면 pageHeight가 변해 페이지가 어긋나서
  // 포커스된 카드만 움직인다.
  const shift = useRef(new Animated.Value(0)).current;
  const isFocused = useRef(false);
  const cardRef = useRef<View>(null);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardWillShow', e => {
      if (!isFocused.current) {
        return;
      }
      cardRef.current?.measureInWindow((_x, y) => {
        const keyboardTop =
          Dimensions.get('window').height - e.endCoordinates.height;
        const overlap = y + pageHeight - keyboardTop;
        if (overlap > 0) {
          Animated.timing(shift, {
            toValue: -(overlap + 8),
            duration: e.duration || 250,
            useNativeDriver: true,
          }).start();
        }
      });
    });
    const hideSub = Keyboard.addListener('keyboardWillHide', e => {
      Animated.timing(shift, {
        toValue: 0,
        duration: e?.duration || 250,
        useNativeDriver: true,
      }).start();
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [shift, pageHeight]);

  return (
    <Animated.View
      ref={cardRef}
      style={{height: pageHeight, transform: [{translateY: shift}]}}>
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
          <Avatar uri={profileImageUrl ? normalizeImageUrl(profileImageUrl) : null} size={28} />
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
                <MapPin size={12} color={StaticColors.onMediaMuted} weight="fill" />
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
            {backgroundColor: theme.elevated},
          ]}>
          <TextInput
            ref={inputRef}
            style={[styles.textInput, {color: theme.text}]}
            placeholder={t('메시지 보내기..')}
            placeholderTextColor={theme.textSecondary}
            value={commentText}
            onChangeText={onCommentChange}
            returnKeyType="send"
            onSubmitEditing={onSendComment}
            onFocus={() => {
              isFocused.current = true;
            }}
            onBlur={() => {
              isFocused.current = false;
            }}
          />
          <TouchableOpacity onPress={onSendComment} style={styles.sendButton}>
            <SendIcon width={18} height={18} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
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
    backgroundColor: StaticColors.scrim,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
    gap: 8,
    zIndex: 2,
  },
  overlayName: {
    fontSize: 13,
    fontWeight: '600',
    color: StaticColors.onMedia,
  },
  overlayDate: {
    fontSize: 11,
    color: StaticColors.onMediaMuted,
    marginTop: 1,
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: StaticColors.scrim,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 4,
  },
  postText: {
    fontSize: 14,
    fontWeight: '500',
    color: StaticColors.onMedia,
    lineHeight: 20,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 12,
    color: StaticColors.onMediaMuted,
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
