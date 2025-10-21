import React from 'react';
import {View, Text, Image, StyleSheet} from 'react-native';
import {Message, ChatRoomResponse} from '@/types/chat';

interface ChatMessageProps {
  item: Message;
  index: number;
  messages: Message[];
  chatRoom: ChatRoomResponse | null;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  item,
  index,
  messages,
  chatRoom,
}) => {
  const isMyMessage = item.isMyMessage;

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

        {/* 메시지 말풍선 👈 이게 없었어요! */}
        <View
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
        </View>

        {/* 상대방 메시지일 때: 말풍선 - 시간 순서 */}
        {!isMyMessage && (
          <Text style={[styles.timeText, styles.timeRightOfBubble]}>
            {formatTime(item.sentAt)}
          </Text>
        )}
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
  messageBubble: {
    maxWidth: '70%',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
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
});
