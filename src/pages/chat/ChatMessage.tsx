import React from 'react';
import {formatTime, formatDate} from '@/utils/dateUtils';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {Video, ResizeMode} from 'expo-av';
import {Message, ChatRoomResponse} from '@/types/chat';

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
  const isMyMessage = item.isMyMessage;
  const isDeleted = item.isDelete === true;
  const isEdited = !isDeleted && !!item.editedAt;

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
          isMyMessage
            ? styles.replyTargetOutsideRight
            : styles.replyTargetOutsideLeft,
        ]}>
        <View style={styles.replyBarOutside} />
        <Text style={styles.replyTextOutside} numberOfLines={1}>
          {item.originTarget?.originContent || '원본 메시지'}
        </Text>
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
        <View style={styles.postIconWrapperOutside}>
          <Text style={styles.postIconOutside}>📄</Text>
        </View>
        <View style={styles.postContentOutside}>
          <Text style={styles.postLabelOutside}>포스트</Text>
          <Text style={styles.postTextOutside} numberOfLines={1}>
            {item.originTarget?.originContent || '포스트 내용'}
          </Text>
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
          <Text style={styles.dateSeparatorText}>
            {formatDate(item.createdAt)}
          </Text>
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
              <View style={styles.defaultMessageProfile}>
                <Text style={styles.profileInitial}>
                  {chatRoom?.userSummary.firstName?.charAt(0).toUpperCase() ||
                    'U'}
                </Text>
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
              <Text style={[styles.timeText, styles.timeLeftOfBubble]}>
                {formatTime(displayTime)}
              </Text>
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
                  ? styles.deletedBubble
                  : isMyMessage
                  ? styles.myMessageBubble
                  : styles.otherMessageBubble,
              ]}>
              {isDeleted ? (
                <Text style={[styles.messageText, styles.deletedText]}>
                  삭제된 메시지입니다
                </Text>
              ) : isPoke ? (
                <Text
                  style={[
                    styles.pokeText,
                    isMyMessage ? styles.myMessageText : styles.otherMessageText,
                  ]}>
                  콕
                </Text>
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
                <Text
                  style={[
                    styles.messageText,
                    isMyMessage ? styles.myMessageText : styles.otherMessageText,
                  ]}>
                  {item.content}
                </Text>
              )}

              {!isPoke &&
                !isDeleted &&
                item.reaction !== undefined &&
                item.reaction !== null && (
                  <View style={styles.reactionContainer}>
                    <Text style={styles.reactionEmoji}>
                      {EMOJI_OPTIONS[item.reaction - 1] || '❤️'}
                    </Text>
                  </View>
                )}
            </TouchableOpacity>

            {isEdited && <Text style={styles.editedMark}>수정됨</Text>}

            {!isMyMessage && (
              <Text style={[styles.timeText, styles.timeRightOfBubble]}>
                {formatTime(displayTime)}
              </Text>
            )}
          </View>
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  dateSeparatorContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  dateSeparatorText: {
    fontSize: 12,
    color: '#999',
    backgroundColor: '#f0f0f0',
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
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666',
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
    backgroundColor: '#E5E5EA',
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
    color: '#000',
  },
  deletedBubble: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  deletedText: {
    color: '#999',
    fontStyle: 'italic',
  },
  editedMark: {
    fontSize: 10,
    color: '#999',
    marginLeft: 6,
    marginRight: 6,
    alignSelf: 'flex-end',
  },
  timeText: {
    fontSize: 10,
    color: '#999',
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
    backgroundColor: '#fff',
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
    backgroundColor: '#f0f0f0',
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
    color: '#666',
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
    backgroundColor: '#fff',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  postIconOutside: {
    fontSize: 14,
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
    color: '#666',
  },
});
