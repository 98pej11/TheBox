import React from 'react';
import {formatTime, formatDate} from '@/utils/dateUtils';
import {View, Image, StyleSheet, TouchableOpacity, Dimensions, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import {Video, ResizeMode} from 'expo-av';
import {Message, ChatRoomResponse} from '@/types/chat';
import {Colors} from '@/styles/colors';
import {File} from 'phosphor-react-native';

interface ChatMessageProps {
  item: Message;
  index: number;
  messages: Message[];
  chatRoom: ChatRoomResponse | null;
  onLongPress: (message: Message) => void;
}

const {width: SCREEN_WIDTH} = Dimensions.get('window');

const EMOJI_OPTIONS = ['❤️', '😊', '🥳', '😮', '😍', '🥲'];

export const ChatMessage: React.FC<ChatMessageProps> = ({
  item,
  index,
  messages,
  chatRoom,
  onLongPress,
}) => {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const isMyMessage = item.isMyMessage;
  const isDeleted = item.isDelete === true;
  const isEdited = !isDeleted && item.isEdit === true;

  const isReplyToText =
    item.originTarget !== null && item.originTarget.originType === 'TEXT';

  const isReplyToPost =
    item.originTarget !== null && item.originTarget.originType === 'POST';

  const shouldShowDateSeparator = () => {
    if (index === 0) return true;
    const currentDate = new Date(messages[index].createdAt).toDateString();
    const previousDate = new Date(messages[index - 1].createdAt).toDateString();
    return currentDate !== previousDate;
  };

  const renderReplyToTextOutside = () => {
    if (!isReplyToText) return null;

    return (
      <View
        style={[
          styles.replyTargetOutside,
          {backgroundColor: theme.inputBackground},
          isMyMessage
            ? styles.replyTargetOutsideRight
            : styles.replyTargetOutsideLeft,
        ]}>
        <View style={styles.replyBarOutside} />
        <AppText
          style={[styles.replyTextOutside, {color: theme.textSecondary}]}
          numberOfLines={1}>
          {item.originTarget?.originContent || '원본 메시지'}
        </AppText>
      </View>
    );
  };

  const renderReplyToPostOutside = () => {
    if (!isReplyToPost) return null;

    return (
      <View
        style={[
          styles.postTargetOutside,
          isMyMessage
            ? styles.postTargetOutsideRight
            : styles.postTargetOutsideLeft,
        ]}>
        <View
          style={[
            styles.postIconWrapperOutside,
            {backgroundColor: theme.background},
          ]}>
          <File size={14} color={theme.textSecondary} weight="fill" />
        </View>
        <View style={styles.postContentOutside}>
          <AppText style={styles.postLabelOutside}>포스트</AppText>
          <AppText
            style={[styles.postTextOutside, {color: theme.textSecondary}]}
            numberOfLines={1}>
            {item.originTarget?.originContent || '포스트 내용'}
          </AppText>
        </View>
      </View>
    );
  };

  const showDateSeparator = shouldShowDateSeparator();
  const isImage = item.messageType === 'IMAGE';
  const isVideo = item.messageType === 'VIDEO';
  const isPoke = item.messageType === 'POKE';
  const isMedia = isImage || isVideo;
  const displayTime = isPoke ? item.updatedAt || item.createdAt : item.createdAt;

  return (
    <>
      {showDateSeparator && (
        <View style={styles.dateSeparatorContainer}>
          <AppText
            style={[
              styles.dateSeparatorText,
              {backgroundColor: theme.inputBackground, color: theme.textSecondary},
            ]}>
            {formatDate(item.createdAt)}
          </AppText>
        </View>
      )}

      <View
        style={[
          styles.messageContainer,
          isMyMessage
            ? styles.myMessageContainer
            : styles.otherMessageContainer,
        ]}>
        {!isMyMessage && (
          <View style={styles.profileContainer}>
            {chatRoom?.userSummary.profileImageUrl ? (
              <Image
                source={{uri: chatRoom.userSummary.profileImageUrl}}
                style={styles.messageProfileImage}
              />
            ) : (
              <View
                style={[
                  styles.defaultMessageProfile,
                  {backgroundColor: theme.inputBackground},
                ]}>
                <AppText
                  style={[styles.profileInitial, {color: theme.textSecondary}]}>
                  {chatRoom?.userSummary.firstName?.charAt(0).toUpperCase() ||
                    'U'}
                </AppText>
              </View>
            )}
          </View>
        )}

        <View style={styles.messageContentWrapper}>
          {/* 삭제된 메시지는 답장 대상·리액션 없이 tombstone만 남긴다 */}
          {!isDeleted && (isReplyToText || isReplyToPost) && (
            <View style={styles.replyTargetWrapper}>
              {renderReplyToTextOutside()}
              {renderReplyToPostOutside()}
            </View>
          )}

          <View
            style={[
              styles.bubbleTimeWrapper,
              isMyMessage
                ? styles.bubbleTimeWrapperRight
                : styles.bubbleTimeWrapperLeft,
            ]}>
            {isMyMessage && (
              <AppText
                style={[
                  styles.timeText,
                  styles.timeLeftOfBubble,
                  {color: theme.textSecondary},
                ]}>
                {formatTime(displayTime)}
              </AppText>
            )}

            <TouchableOpacity
              activeOpacity={isDeleted ? 1 : 0.9}
              // 삭제된 메시지와 콕은 답장·복사·수정 대상이 될 수 없다
              onLongPress={
                isDeleted || isPoke ? undefined : () => onLongPress(item)
              }
              style={[
                // 삭제되면 원래 타입(콕/미디어)과 무관하게 일반 말풍선 모양으로 되돌린다
                isDeleted
                  ? styles.messageBubble
                  : isPoke
                  ? styles.pokeBubble
                  : isMedia
                  ? styles.mediaBubble
                  : styles.messageBubble,
                isDeleted
                  ? [styles.deletedBubble, {borderColor: theme.border}]
                  : isMyMessage
                  ? styles.myMessageBubble
                  : [
                      styles.otherMessageBubble,
                      {backgroundColor: theme.inputBackground},
                    ],
              ]}>
              {isDeleted ? (
                <AppText
                  style={[
                    styles.messageText,
                    styles.deletedText,
                    {color: theme.textSecondary},
                  ]}>
                  삭제된 메시지입니다
                </AppText>
              ) : isPoke ? (
                <AppText
                  style={[
                    styles.pokeText,
                    isMyMessage
                      ? styles.myMessageText
                      : {color: theme.text},
                  ]}>
                  콕
                </AppText>
              ) : isImage ? (
                <Image
                  source={{uri: item.content as string}}
                  style={styles.mediaContent}
                  resizeMode="cover"
                />
              ) : isVideo ? (
                <Video
                  source={{uri: item.content as string}}
                  style={styles.mediaContent}
                  resizeMode={ResizeMode.COVER}
                  useNativeControls
                />
              ) : (
                <AppText
                  style={[
                    styles.messageText,
                    isMyMessage
                      ? styles.myMessageText
                      : {color: theme.text},
                  ]}>
                  {item.content}
                </AppText>
              )}

              {!isPoke &&
                !isDeleted &&
                item.reaction !== undefined &&
                item.reaction !== null && (
                  <View
                    style={[
                      styles.reactionContainer,
                      {backgroundColor: theme.cardBackground},
                    ]}>
                    <AppText style={styles.reactionEmoji}>
                      {EMOJI_OPTIONS[item.reaction - 1] || '❤️'}
                    </AppText>
                  </View>
                )}
            </TouchableOpacity>

            {isEdited && (
              <AppText style={[styles.editedMark, {color: theme.textSecondary}]}>
                수정됨
              </AppText>
            )}

            {!isMyMessage && (
              <AppText
                style={[
                  styles.timeText,
                  styles.timeRightOfBubble,
                  {color: theme.textSecondary},
                ]}>
                {formatTime(displayTime)}
              </AppText>
            )}
          </View>
        </View>
      </View>
    </>
  );
};

// 색상은 theme에서 런타임 주입 — 브랜드 퍼플(#8426ee)과 내 말풍선 글자(#fff)만 고정
const styles = StyleSheet.create({
  dateSeparatorContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  dateSeparatorText: {
    fontSize: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  messageContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 15,
    paddingHorizontal: 15,
  },
  myMessageContainer: {
    justifyContent: 'flex-end',
  },
  otherMessageContainer: {
    justifyContent: 'flex-start',
  },
  profileContainer: {
    marginRight: 10,
  },
  messageProfileImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  defaultMessageProfile: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  messageContentWrapper: {},
  replyTargetWrapper: {
    maxWidth: SCREEN_WIDTH * 0.7,
    marginBottom: 4,
  },
  bubbleTimeWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  bubbleTimeWrapperRight: {
    alignSelf: 'flex-end',
  },
  bubbleTimeWrapperLeft: {
    alignSelf: 'flex-start',
  },
  messageBubble: {
    maxWidth: SCREEN_WIDTH * 0.7,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    position: 'relative',
    overflow: 'visible',
  },
  myMessageBubble: {
    backgroundColor: '#8426ee',
    borderBottomRightRadius: 5,
  },
  otherMessageBubble: {
    borderBottomLeftRadius: 5,
  },
  mediaBubble: {
    maxWidth: SCREEN_WIDTH * 0.7,
    borderRadius: 20,
    overflow: 'hidden',
    padding: 3,
  },
  mediaContent: {
    width: 200,
    height: 200,
    borderRadius: 17,
  },
  pokeBubble: {
    maxWidth: SCREEN_WIDTH * 0.7,
    paddingHorizontal: 22,
    paddingVertical: 16,
    borderRadius: 24,
  },
  pokeText: {
    fontSize: 24,
    fontWeight: '900',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  myMessageText: {
    color: '#fff',
  },
  otherMessageText: {
  },
  deletedBubble: {
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  deletedText: {
    fontStyle: 'italic',
  },
  editedMark: {
    fontSize: 10,
    marginLeft: 6,
    marginRight: 6,
    alignSelf: 'flex-end',
  },
  timeText: {
    fontSize: 10,
  },
  timeLeftOfBubble: {
    marginRight: 6,
  },
  timeRightOfBubble: {
    marginLeft: 6,
  },
  reactionContainer: {
    position: 'absolute',
    bottom: -15,
    right: 8,
    borderRadius: 20,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  reactionEmoji: {
    fontSize: 12,
  },
  replyTargetOutside: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignSelf: 'flex-start',
  },
  replyTargetOutsideRight: {
    alignSelf: 'flex-end',
  },
  replyTargetOutsideLeft: {
    alignSelf: 'flex-start',
  },
  replyBarOutside: {
    width: 2,
    height: 20,
    backgroundColor: '#8426ee',
    borderRadius: 1,
    marginRight: 8,
  },
  replyTextOutside: {
    fontSize: 12,
    flexWrap: 'wrap',
    minWidth: 20,
  },
  postTargetOutside: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(132, 38, 238, 0.1)',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginBottom: 4,
    width: '100%',
  },
  postTargetOutsideRight: {
    alignSelf: 'flex-end',
  },
  postTargetOutsideLeft: {
    alignSelf: 'flex-start',
  },
  postIconWrapperOutside: {
    width: 24,
    height: 24,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  postContentOutside: {
    flex: 1,
  },
  postLabelOutside: {
    fontSize: 10,
    color: '#8426ee',
    fontWeight: '600',
    marginBottom: 1,
  },
  postTextOutside: {
    fontSize: 11,
  },
});
