import React, {useState} from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
  Dimensions,
} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import {Message, ChatRoomResponse} from '@/types/chat';
import {websocketStore} from '@/stores/websocketStore';
import {chatStore} from '@/stores/chatStore';
import CopyIcon from '@/statics/icons/Chat/copy.svg';
import ReplyIcon from '@/statics/icons/Chat/reply.svg';

interface ChatMessageProps {
  item: Message;
  index: number;
  messages: Message[];
  chatRoom: ChatRoomResponse | null;
}

const {width: SCREEN_WIDTH} = Dimensions.get('window');

// 이모지 옵션 (인덱스 0~5)
const EMOJI_OPTIONS = ['❤️', '😊', '🥳', '😮', '😍', '🥲'];

export const ChatMessage: React.FC<ChatMessageProps> = ({
  item,
  index,
  messages,
  chatRoom,
}) => {
  const isMyMessage = item.isMyMessage;
  const [showReactionModal, setShowReactionModal] = useState(false);

  // 메시지 타입 판별
  const isReplyToText =
    item.originTarget !== null && item.originTarget.originType === 'TEXT';

  const isReplyToPost =
    item.originTarget !== null && item.originTarget.originType === 'POST';

  // ✅ 수정된 시간 포맷 함수
  const formatTime = (createdAt: string) => {
    try {
      const date = new Date(createdAt);

      // 로컬 시간으로 자동 변환하여 포맷팅
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');

      return `${hours}:${minutes}`;
    } catch (error) {
      return '';
    }
  };

  // ✅ 수정된 날짜 포맷 함수
  const formatDate = (createdAt: string) => {
    try {
      const date = new Date(createdAt);

      // 로컬 시간으로 자동 변환하여 날짜 포맷팅
      return new Intl.DateTimeFormat('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(date);
    } catch (error) {
      return '';
    }
  };

  const shouldShowDateSeparator = () => {
    if (index === 0) return true;
    const currentMessage = messages[index];
    const previousMessage = messages[index - 1];
    const currentDate = new Date(currentMessage.createdAt).toDateString();
    const previousDate = new Date(previousMessage.createdAt).toDateString();
    return currentDate !== previousDate;
  };

  const handleEmojiSelect = (emojiIndex: number) => {
    if (!chatStore.selectedChatRoom) return;

    websocketStore.send({
      eventType: 'REACTION',
      roomKey: chatStore.selectedChatRoom.roomKey,
      userId: chatStore.currentUserId,
      originId: item.messageId,
      reactionType: emojiIndex,
    });

    setShowReactionModal(false);
  };

  const handleCopy = () => {
    Clipboard.setString(item.content);
    setShowReactionModal(false);
  };

  const handleReply = () => {
    chatStore.setReplyTarget(item);
    setShowReactionModal(false);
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
          {(isReplyToText || isReplyToPost) && (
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
                {formatTime(item.createdAt)}
              </Text>
            )}

            <TouchableOpacity
              activeOpacity={0.9}
              onLongPress={() => setShowReactionModal(true)}
              style={[
                styles.messageBubble,
                isMyMessage
                  ? styles.myMessageBubble
                  : styles.otherMessageBubble,
              ]}>
              <Text
                style={[
                  styles.messageText,
                  isMyMessage ? styles.myMessageText : styles.otherMessageText,
                ]}>
                {item.content}
              </Text>

              {item.reaction !== undefined && item.reaction !== null && (
                <View style={styles.reactionContainer}>
                  <Text style={styles.reactionEmoji}>
                    {EMOJI_OPTIONS[item.reaction] || '❤️'}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            {!isMyMessage && (
              <Text style={[styles.timeText, styles.timeRightOfBubble]}>
                {formatTime(item.createdAt)}
              </Text>
            )}
          </View>
        </View>
      </View>

      {/* 리액션 모달 */}
      <Modal
        visible={showReactionModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowReactionModal(false)}>
        <TouchableWithoutFeedback onPress={() => setShowReactionModal(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.centeredContent}>
                <View style={styles.emojiBar}>
                  <Text style={styles.emojiBarTitle}>
                    공감을 남기려면 길게 누르세요
                  </Text>
                  <View style={styles.emojiRow}>
                    {EMOJI_OPTIONS.map((emoji, idx) => (
                      <TouchableOpacity
                        key={idx}
                        style={styles.emojiButton}
                        onPress={() => handleEmojiSelect(idx)}>
                        <Text style={styles.emojiText}>{emoji}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View
                  style={[
                    styles.messageAndOptionsWrapper,
                    isMyMessage
                      ? styles.messageAndOptionsRight
                      : styles.messageAndOptionsLeft,
                  ]}>
                  <View style={styles.messagePreviewContainer}>
                    <View
                      style={[
                        styles.messageBubblePreview,
                        isMyMessage
                          ? styles.myMessageBubble
                          : styles.otherMessageBubble,
                      ]}>
                      <Text
                        style={[
                          styles.messageText,
                          isMyMessage
                            ? styles.myMessageText
                            : styles.otherMessageText,
                        ]}>
                        {item.content}
                      </Text>
                    </View>
                  </View>

                  <View style={[styles.optionsMenu, {maxWidth: 150}]}>
                    <TouchableOpacity
                      style={styles.optionItem}
                      onPress={handleReply}>
                      <ReplyIcon width={18} height={18} color="#000" />
                      <Text style={styles.optionText}>답글 달기</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.optionItem, styles.optionItemLast]}
                      onPress={handleCopy}>
                      <CopyIcon width={18} height={18} color="#000" />
                      <Text style={styles.optionText}>복사</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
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
  // 👇 수정: 전체 래퍼
  messageContentWrapper: {
    // 자식들을 세로로 배치
  },
  // 👇 추가: 답글 대상 전용 래퍼
  replyTargetWrapper: {
    // width 제거 → 텍스트 길이에 맞게 자동 조정
    maxWidth: SCREEN_WIDTH * 0.7, // 최대 70%까지만 확장
    marginBottom: 4,
  },
  // 말풍선 + 시간 래퍼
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
    // maxWidth: SCREEN_WIDTH * 0.7,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    position: 'relative',
  },
  myMessageBubble: {
    backgroundColor: '#8426ee',
    borderBottomRightRadius: 5,
  },
  otherMessageBubble: {
    backgroundColor: '#E5E5EA',
    borderBottomLeftRadius: 5,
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
    alignSelf: 'flex-start', // 내용에 맞게 너비 결정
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
    minWidth: 20, // 텍스트가 짧을 때 최소 너비
  },

  // POST 답글 대상 스타일
  postTargetOutside: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(132, 38, 238, 0.1)',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginBottom: 4,
    width: '100%', // 👈 부모(replyTargetWrapper)의 100%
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

  // 모달 스타일
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centeredContent: {
    width: SCREEN_WIDTH * 0.85,
    alignItems: 'center',
  },
  emojiBar: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 30,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 12,
    width: '100%',
  },
  emojiBarTitle: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10,
  },
  emojiRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  emojiButton: {
    padding: 3,
  },
  emojiText: {
    fontSize: 28,
  },
  messageAndOptionsWrapper: {
    width: '100%',
  },
  messageAndOptionsLeft: {
    alignItems: 'flex-start',
  },
  messageAndOptionsRight: {
    alignItems: 'flex-end',
  },
  messagePreviewContainer: {
    marginBottom: 12,
  },
  messageBubblePreview: {
    maxWidth: '70%',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
  },
  optionsMenu: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 16,
    overflow: 'hidden',
    minWidth: 140,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    gap: 12,
  },
  optionItemLast: {
    borderBottomWidth: 0,
  },
  optionText: {
    fontSize: 15,
    color: '#000',
  },
});
