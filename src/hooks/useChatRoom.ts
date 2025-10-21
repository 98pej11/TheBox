import {useState, useEffect, useRef} from 'react';
import {Alert} from 'react-native';
import {chatStore} from '@/stores/chatStore';
import {accountStore} from '@/stores/accountStore';
import {enterChatRoom} from '@/apis/enterChatRoom';
import {leaveChatRoom} from '@/apis/leaveChatRoom';
import {getOneChatRoom} from '@/apis/getOneChatRoom';
import {Message} from '@/types/chat';

export const useChatRoom = (
  wsEnterRoom: (roomKey: string) => void,
  wsLeaveRoom: () => void,
  wsSendMessage: (content: string) => void,
  wsSendTyping: () => void,
  wsEditMessage: (messageId: number, content: string) => void,
) => {
  const {selectedChatRoom, isConnected} = chatStore;

  const [messageText, setMessageText] = useState('');
  const [editingMessageId, setEditingMessageId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    chatStore.setCurrentUserId();

    if (selectedChatRoom) {
      initializeChatRoom();
    }

    return () => {
      handleLeaveChatRoom();
    };
  }, [selectedChatRoom]);

  const initializeChatRoom = async () => {
    if (!selectedChatRoom) return;

    try {
      setLoading(true);
      setError(null);
      chatStore.clearMessages();

      await enterChatRoom(selectedChatRoom.chatRoomId);
      console.log('채팅방 입장 성공:', selectedChatRoom.chatRoomId);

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
              originTarget: {
                originId: Number(messageData.originTarget?.originId || 0),
                originType: messageData.originTarget?.originType || 'POST',
                originContent: messageData.originTarget?.originContent || '',
              },
              content: messageData.content || '',
              reaction: messageData.reaction
                ? {
                    reactionId: Number(messageData.reaction.reactionId || 0),
                    reactionUserId: Number(
                      messageData.reaction.reactionUserId || 0,
                    ),
                    reactionType: messageData.reaction.reactionType || 'HEART',
                  }
                : {
                    reactionId: 0,
                    reactionUserId: 0,
                    reactionType: 'HEART',
                  },
              isRead: Boolean(messageData.isRead),
              isEdit: Boolean(messageData.isEdit),
              isDelete: Boolean(messageData.isDelete),
              sentAt: messageData.sentAt || new Date().toISOString(),
            }),
          );

          transformedMessages.forEach(message => {
            chatStore.addMessage(message);
          });
        }
      } catch (messageError) {
        console.error('기존 메시지 불러오기 실패:', messageError);
      }
      console.log('🔌 isConnected:', isConnected); // 👈 이거 추가
      wsEnterRoom(selectedChatRoom.roomKey);
    } catch (error) {
      console.error('채팅방 초기화 실패:', error);
      setError('채팅방 입장에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveChatRoom = async () => {
    if (selectedChatRoom) {
      try {
        wsLeaveRoom();
        await leaveChatRoom(selectedChatRoom.chatRoomId);
        console.log('채팅방 나가기 성공:', selectedChatRoom.chatRoomId);
        chatStore.clearMessages();
      } catch (error) {
        console.error('채팅방 나가기 실패:', error);
      }
    }
  };

  const handleSendMessage = () => {
    if (!messageText.trim() || !isConnected || !selectedChatRoom) {
      Alert.alert(
        '알림',
        isConnected ? '메시지를 입력하세요.' : '연결 중입니다...',
      );
      return;
    }

    try {
      if (editingMessageId) {
        wsEditMessage(editingMessageId, messageText.trim());
        setEditingMessageId(null);
      } else {
        wsSendMessage(messageText.trim());
      }
      setMessageText('');
    } catch (error) {
      console.error('메시지 전송 실패:', error);
      Alert.alert('오류', '메시지 처리에 실패했습니다.');
    }
  };

  const handleTyping = () => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    wsSendTyping();
    typingTimeoutRef.current = setTimeout(() => {}, 2000);
  };

  const handleMessageTextChange = (text: string) => {
    setMessageText(text);
    handleTyping();
  };

  return {
    messageText,
    editingMessageId,
    loading,
    error,
    setEditingMessageId,
    setMessageText,
    handleSendMessage,
    handleMessageTextChange,
    initializeChatRoom,
  };
};
