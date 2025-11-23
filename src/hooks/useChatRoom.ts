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
    // 구독은 accountStore에서 전역으로 처리하므로 여기서는 제거

    if (selectedChatRoom) {
      initializeChatRoom();
    }

    return () => {
      console.log('🎬 useChatRoom unmounted');
      handleLeaveChatRoom();
      // 구독 해제도 로그아웃 시에만 처리하므로 여기서는 제거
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

        console.log(
          '📦 받아온 전체 messagesData:',
          JSON.stringify(messagesData, null, 2),
        );

        if (messagesData && Array.isArray(messagesData)) {
          const transformedMessages: Message[] = messagesData.map(
            (messageData: any) => ({
              messageId: Number(messageData.messageId),
              userId: Number(messageData.userId),
              isMyMessage: Boolean(messageData.isMyMessage),
              messageType: messageData.messageType || 'TEXT',
              // 👇 수정: originTarget이 실제로 있을 때만 객체 생성, 없으면 null
              originTarget: messageData.originTarget
                ? {
                    originId: Number(messageData.originTarget.originId || 0),
                    originType: messageData.originTarget.originType || 'POST',
                    originContent: messageData.originTarget.originContent || '',
                  }
                : null,
              content: messageData.content || '',
              reaction: messageData.reaction,
              // ✅ UTC 변환 로직 추가
              createdAt: messageData.createdAt
                ? messageData.createdAt.includes('T')
                  ? messageData.createdAt.endsWith('Z')
                    ? messageData.createdAt
                    : messageData.createdAt + 'Z'
                  : messageData.createdAt.replace(' ', 'T') + 'Z'
                : new Date().toISOString(),
            }),
          );

          transformedMessages.forEach(message => {
            chatStore.addMessage(message);
          });
          console.log('✅ 메시지 로드 완료:', transformedMessages.length);

          // 👇 추가: 마지막 메시지(messageInfo)도 함께 추가
          if (selectedChatRoom.messageInfo) {
            const lastMessage: Message = {
              messageId: Number(selectedChatRoom.messageInfo.messageId),
              userId: chatStore.currentUserId || 0,
              isMyMessage: Boolean(selectedChatRoom.messageInfo.isMyMessage),
              messageType: selectedChatRoom.messageInfo.messageType || 'TEXT',
              originTarget: null,
              content: selectedChatRoom.messageInfo.content || '',
              reaction: undefined,
              createdAt: selectedChatRoom.messageInfo.createdAt
                ? selectedChatRoom.messageInfo.createdAt.includes('T')
                  ? selectedChatRoom.messageInfo.createdAt.endsWith('Z')
                    ? selectedChatRoom.messageInfo.createdAt
                    : selectedChatRoom.messageInfo.createdAt + 'Z'
                  : selectedChatRoom.messageInfo.createdAt.replace(' ', 'T') +
                    'Z'
                : new Date().toISOString(),
            };
            chatStore.addMessage(lastMessage);
            console.log('✅ 마지막 메시지 추가:', lastMessage.messageId);
          }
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

      // 답글이 있는 경우
      if (chatStore.replyTarget) {
        const originType = chatStore.replyTarget.originTarget
          ? chatStore.replyTarget.originTarget.originType
          : 'TEXT';

        const originId = chatStore.replyTarget.originTarget
          ? chatStore.replyTarget.originTarget.originId
          : chatStore.replyTarget.messageId;

        console.log('📝 답글 전송:', {
          originId,
          originType,
        });

        // 👇 추가: 서버 전송 전에 즉시 화면에 표시
        const tempMessage: Message = {
          messageId: Date.now(), // 임시 ID
          userId: chatStore.currentUserId!,
          isMyMessage: true,
          messageType: 'TEXT',
          originTarget: {
            originId: originId,
            originType: originType,
            originContent: chatStore.replyTarget.content,
          },
          content: messageText.trim(),
          reaction: undefined,
          createdAt: new Date().toISOString(),
        };

        chatStore.addMessage(tempMessage);

        websocketStore.sendMessage(
          selectedChatRoom.roomKey,
          messageText.trim(),
          originId,
          originType,
        );

        // 답글 대상 초기화
        chatStore.clearReplyTarget();
      } else {
        // 일반 메시지
        websocketStore.sendMessage(
          selectedChatRoom.roomKey,
          messageText.trim(),
        );
      }

      setMessageText('');
      console.log('✅ 메시지 전송 완료');
    } catch (error) {
      console.error('❌ 메시지 전송 실패:', error);
      Alert.alert('오류', '메시지 처리에 실패했습니다.');
    }
  };

  // const handleSendMessage = () => {
  //   if (!websocketStore.isConnected || !selectedChatRoom) {
  //     Alert.alert('알림', '연결 중입니다...');
  //     return;
  //   }

  //   if (!messageText.trim()) {
  //     return;
  //   }

  //   try {
  //     console.log('💬 메시지 전송 시도:', messageText);

  //     // 답글이 있는 경우
  //     if (chatStore.replyTarget) {
  //       // 👇 수정: 답글 대상의 originType 사용
  //       const originType = chatStore.replyTarget.originTarget
  //         ? chatStore.replyTarget.originTarget.originType
  //         : 'TEXT';

  //       const originId = chatStore.replyTarget.originTarget
  //         ? chatStore.replyTarget.originTarget.originId
  //         : chatStore.replyTarget.messageId;

  //       console.log('📝 답글 전송:', {
  //         originId,
  //         originType,
  //       });

  //       websocketStore.sendMessage(
  //         selectedChatRoom.roomKey,
  //         messageText.trim(),
  //         originId,
  //         originType,
  //       );

  //       // 답글 대상 초기화
  //       chatStore.clearReplyTarget();
  //     } else {
  //       // 일반 메시지
  //       websocketStore.sendMessage(
  //         selectedChatRoom.roomKey,
  //         messageText.trim(),
  //       );
  //     }

  //     setMessageText('');
  //     console.log('✅ 메시지 전송 완료');
  //   } catch (error) {
  //     console.error('❌ 메시지 전송 실패:', error);
  //     Alert.alert('오류', '메시지 처리에 실패했습니다.');
  //   }
  // };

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
