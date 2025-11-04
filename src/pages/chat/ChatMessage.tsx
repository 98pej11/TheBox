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

  const formatTime = (sentAt: string) => {
    try {
      const date = new Date(sentAt);
      return date.toLocaleTimeString('ko-KR', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      return '';
    }
  };

  const formatDate = (sentAt: string) => {
    try {
      const date = new Date(sentAt);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const day = date.getDate();
      return `${year}년 ${month}월 ${day}일`;
    } catch (error) {
      return '';
    }
  };

  const shouldShowDateSeparator = () => {
    if (index === 0) return true;
    const currentMessage = messages[index];
    const previousMessage = messages[index - 1];
    const currentDate = new Date(currentMessage.sentAt).toDateString();
    const previousDate = new Date(previousMessage.sentAt).toDateString();
    return currentDate !== previousDate;
  };

  // 리액션 선택 (인덱스 0~5 전송)
  const handleEmojiSelect = (emojiIndex: number) => {
    console.log('🎉 Reaction selected index:', emojiIndex);

    if (!chatStore.selectedChatRoom) return;

    websocketStore.send({
      eventType: 'REACTION',
      roomKey: chatStore.selectedChatRoom.roomKey,
      userId: chatStore.currentUserId,
      originId: item.messageId,
      reactionType: emojiIndex, // 👈 0~5
    });

    setShowReactionModal(false);
  };

  // 복사
  const handleCopy = () => {
    Clipboard.setString(item.content);
    setShowReactionModal(false);
  };

  // 답글달기
  const handleReply = () => {
    // TODO: 답글 기능 구현
    setShowReactionModal(false);
  };

  const showDateSeparator = shouldShowDateSeparator();

  return (
    <>
      {showDateSeparator && (
        <View style={styles.dateSeparatorContainer}>
          <Text style={styles.dateSeparatorText}>
            {formatDate(item.sentAt)}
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
        {/* 상대방 메시지일 때 프로필 이미지 */}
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

        {/* 내 메시지일 때: 시간 - 말풍선 순서 */}
        {isMyMessage && (
          <Text style={[styles.timeText, styles.timeLeftOfBubble]}>
            {formatTime(item.sentAt)}
          </Text>
        )}

        {/* 메시지 말풍선 */}
        <TouchableOpacity
          activeOpacity={0.9}
          onLongPress={() => setShowReactionModal(true)}
          style={[
            styles.messageBubble,
            isMyMessage ? styles.myMessageBubble : styles.otherMessageBubble,
          ]}>
          <Text
            style={[
              styles.messageText,
              isMyMessage ? styles.myMessageText : styles.otherMessageText,
            ]}>
            {item.content}
          </Text>

          {/* 리액션 표시 */}
          {item.reaction !== undefined && item.reaction !== null && (
            <View style={styles.reactionContainer}>
              <Text style={styles.reactionEmoji}>
                {EMOJI_OPTIONS[item.reaction] || '❤️'}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {/* 상대방 메시지일 때: 말풍선 - 시간 순서 */}
        {!isMyMessage && (
          <Text style={[styles.timeText, styles.timeRightOfBubble]}>
            {formatTime(item.sentAt)}
          </Text>
        )}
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
                {/* 이모지 바 (위) - 항상 중앙 */}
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

                {/* 메시지 + 옵션 래퍼 (정렬용) */}
                <View
                  style={[
                    styles.messageAndOptionsWrapper,
                    isMyMessage
                      ? styles.messageAndOptionsRight
                      : styles.messageAndOptionsLeft,
                  ]}>
                  {/* 메시지 미리보기 */}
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

                  {/* 옵션 메뉴 */}
                  <View
                    style={[
                      styles.optionsMenu,
                      {
                        maxWidth: 150,
                      },
                    ]}>
                    <TouchableOpacity
                      style={styles.optionItem}
                      onPress={handleReply}>
                      <ReplyIcon width={18} height={18} />
                      <Text style={styles.optionText}>답글 달기</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.optionItem, styles.optionItemLast]}
                      onPress={handleCopy}>
                      <CopyIcon width={18} height={18} />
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
  messageBubble: {
    maxWidth: '70%',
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
    alignSelf: 'flex-end',
  },
  timeRightOfBubble: {
    marginLeft: 6,
    alignSelf: 'flex-end',
  },
  reactionContainer: {
    position: 'absolute',
    bottom: -15,
    right: 8,
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 6,
    paddingVertical: 4,
    // borderWidth: 1,
    // borderColor: '#E0E0E0',
  },
  reactionEmoji: {
    fontSize: 12,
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
  // 이모지 바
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
  plusButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusText: {
    fontSize: 20,
    color: '#666',
  },
  // 메시지 + 옵션 래퍼
  messageAndOptionsWrapper: {
    width: '100%',
  },
  messageAndOptionsLeft: {
    alignItems: 'flex-start',
  },
  messageAndOptionsRight: {
    alignItems: 'flex-end',
  },
  // 메시지 미리보기
  messagePreviewContainer: {
    marginBottom: 12,
  },
  messageBubblePreview: {
    maxWidth: '70%',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
  },
  // 옵션 메뉴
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
  optionIcon: {
    fontSize: 18,
    marginRight: 12,
    width: 22,
  },
  optionText: {
    fontSize: 15,
    color: '#000',
  },
  dangerText: {
    color: '#ff3b30',
  },
});
