import {useState, useEffect, useRef, useCallback} from 'react';
import {Alert} from 'react-native';
import {chatStore} from '@/stores/chatStore';
import {websocketStore} from '@/stores/websocketStore';
import {accountStore} from '@/stores/accountStore';
import {enterChatRoom} from '@/apis/enterChatRoom';
import {leaveChatRoom} from '@/apis/leaveChatRoom';
import {getOneChatRoom} from '@/apis/getOneChatRoom';
import {Message} from '@/types/chat';

export const useChatRoom = () => {
  const {selectedChatRoom} = chatStore;

  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const chatRoomIdRef = useRef<number | null>(null);

  useEffect(() => {
    chatStore.setCurrentUserId();
    chatStore.subscribeToMessages();

    if (selectedChatRoom) {
      chatRoomIdRef.current = selectedChatRoom.chatRoomId;
      initializeChatRoom();
    }

    return () => {
      handleLeaveChatRoom();
      chatStore.unsubscribeFromMessages();
      chatStore.clearTypingState();

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [selectedChatRoom]);

  const normalizeTimestamp = (createdAt: string | undefined): string => {
    if (!createdAt) return new Date().toISOString();
    if (createdAt.includes('T')) {
      return createdAt.endsWith('Z') ? createdAt : createdAt + 'Z';
    }
    return createdAt.replace(' ', 'T') + 'Z';
  };

  const initializeChatRoom = async () => {
    if (!selectedChatRoom) return;

    try {
      setLoading(true);
      setError(null);
      chatStore.clearMessages();

      await enterChatRoom(selectedChatRoom.chatRoomId);

      try {
        const lastMessageId = selectedChatRoom.messageInfo.messageId;
        const messagesData = await getOneChatRoom(
          selectedChatRoom.chatRoomId,
          lastMessageId,
          20,
        );

        if (messagesData && Array.isArray(messagesData)) {
          const transformedMessages: Message[] = messagesData.map(
            (messageData: any) => ({
              messageId: Number(messageData.messageId),
              userId: Number(messageData.userId),
              isMyMessage: Boolean(messageData.isMyMessage),
              messageType: messageData.messageType || 'TEXT',
              originTarget: messageData.originTarget
                ? {
                    originId: Number(messageData.originTarget.originId || 0),
                    originType: (messageData.originTarget.originType === 'TEXT' ? 'TEXT' : 'POST') as 'TEXT' | 'POST',
                    originContent: messageData.originTarget.originContent || '',
                  }
                : null,
              content: messageData.content || '',
              reaction: messageData.reaction,
              createdAt: normalizeTimestamp(messageData.createdAt),
            }),
          );

          transformedMessages.forEach(message => {
            chatStore.addMessage(message);
          });

          // 마지막 메시지도 추가 (addMessage가 중복 체크함)
          if (selectedChatRoom.messageInfo) {
            const lastMessage: Message = {
              messageId: Number(selectedChatRoom.messageInfo.messageId),
              userId: chatStore.currentUserId || 0,
              isMyMessage: Boolean(selectedChatRoom.messageInfo.isMyMessage),
              messageType: selectedChatRoom.messageInfo.messageType || 'TEXT',
              originTarget: null,
              content: selectedChatRoom.messageInfo.content || '',
              reaction: undefined,
              createdAt: normalizeTimestamp(selectedChatRoom.messageInfo.createdAt),
            };
            chatStore.addMessage(lastMessage);
          }
        }
      } catch (messageError) {
        console.error('Failed to load messages:', messageError);
      }

      const token = accountStore.accessToken;
      websocketStore.connect(selectedChatRoom.roomKey, token);
    } catch (err) {
      setError('채팅방 입장에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveChatRoom = async () => {
    const roomId = chatRoomIdRef.current;
    if (roomId) {
      try {
        websocketStore.disconnect();
        await leaveChatRoom(roomId);
        chatStore.clearMessages();
      } catch (err) {
        console.error('Failed to leave chat room:', err);
      }
      chatRoomIdRef.current = null;
    }
  };

  const handleSendMessage = () => {
    if (!websocketStore.isConnected || !selectedChatRoom) {
      Alert.alert('알림', '연결 중입니다...');
      return;
    }

    if (!messageText.trim()) {
      return;
    }

    try {
      if (chatStore.replyTarget) {
        const originType = chatStore.replyTarget.originTarget
          ? chatStore.replyTarget.originTarget.originType
          : 'TEXT';

        const originId = chatStore.replyTarget.originTarget
          ? chatStore.replyTarget.originTarget.originId
          : chatStore.replyTarget.messageId;

        websocketStore.sendMessage(
          selectedChatRoom.roomKey,
          messageText.trim(),
          originId,
          originType,
        );

        chatStore.clearReplyTarget();
      } else {
        websocketStore.sendMessage(
          selectedChatRoom.roomKey,
          messageText.trim(),
        );
      }

      setMessageText('');
    } catch (err) {
      Alert.alert('오류', '메시지 처리에 실패했습니다.');
    }
  };

  const handleTyping = useCallback(() => {
    if (!selectedChatRoom) return;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    websocketStore.sendTyping(selectedChatRoom.roomKey);

    // 2초 내 추가 입력 없으면 타이핑 신호 중단
    typingTimeoutRef.current = setTimeout(() => {
      typingTimeoutRef.current = null;
    }, 2000);
  }, [selectedChatRoom]);

  const handleMessageTextChange = (text: string) => {
    setMessageText(text);
    handleTyping();
  };

  return {
    messageText,
    loading,
    error,
    setMessageText,
    handleSendMessage,
    handleMessageTextChange,
    initializeChatRoom,
  };
};
