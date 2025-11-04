import {useState, useEffect, useRef} from 'react';
import {Alert} from 'react-native';
import {chatStore} from '@/stores/chatStore';
import {websocketStore} from '@/stores/websocketStore';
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

  useEffect(() => {
    console.log('🎬 useChatRoom mounted, room:', selectedChatRoom?.roomKey);
    chatStore.setCurrentUserId();

    if (selectedChatRoom) {
      initializeChatRoom();
    }

    return () => {
      console.log('🎬 useChatRoom unmounted');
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
      console.log('✅ 채팅방 입장 성공:', selectedChatRoom.chatRoomId);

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
              reaction: messageData.reaction,
              sentAt: messageData.sentAt || new Date().toISOString(),
            }),
          );

          transformedMessages.forEach(message => {
            chatStore.addMessage(message);
          });
          console.log('✅ 메시지 로드 완료:', transformedMessages.length);
        }
      } catch (messageError) {
        console.error('❌ 기존 메시지 불러오기 실패:', messageError);
      }

      console.log('🚪 WebSocket 방 입장 시도...');
      websocketStore.enterRoom(selectedChatRoom.roomKey);
      console.log('✅ enterRoom 완료');
    } catch (error) {
      console.error('❌ 채팅방 초기화 실패:', error);
      setError('채팅방 입장에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveChatRoom = async () => {
    if (selectedChatRoom) {
      try {
        websocketStore.leaveRoom();
        await leaveChatRoom(selectedChatRoom.chatRoomId);
        console.log('✅ 채팅방 나가기 성공:', selectedChatRoom.chatRoomId);
        chatStore.clearMessages();
      } catch (error) {
        console.error('❌ 채팅방 나가기 실패:', error);
      }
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
      console.log('💬 메시지 전송 시도:', messageText);
      websocketStore.sendMessage(selectedChatRoom.roomKey, messageText.trim());
      setMessageText('');
      console.log('✅ 메시지 전송 완료');
    } catch (error) {
      console.error('❌ 메시지 전송 실패:', error);
      Alert.alert('오류', '메시지 처리에 실패했습니다.');
    }
  };

  const handleTyping = () => {
    if (!selectedChatRoom) return;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    websocketStore.sendTyping(selectedChatRoom.roomKey);
    typingTimeoutRef.current = setTimeout(() => {}, 2000);
  };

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
