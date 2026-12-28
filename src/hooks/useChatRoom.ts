import {useState, useEffect, useRef, useCallback} from 'react';
import {chatStore} from '@/stores/chatStore';
import {websocketStore} from '@/stores/websocketStore';
import {accountStore} from '@/stores/accountStore';
import {enterChatRoom, getOneChatRoom} from '@/apis';
import {Message} from '@/types/chat';
import {uploadChatMediaToS3} from '@/utils/uploadUtils';
import {showToast} from '@/stores/toastStore';
import {t} from '@/i18n';

export const useChatRoom = () => {
  const {selectedChatRoom} = chatStore;

  const [messageText, setMessageText] = useState('');

  // 금지어로 거절된 글을 입력창에 되돌린다. 그 사이 새로 친 글이 있으면 덮지 않는다
  const draftToRestore = chatStore.draftToRestore;
  useEffect(() => {
    if (draftToRestore) {
      const draft = chatStore.takeDraftToRestore();
      setMessageText(cur => cur || draft || '');
    }
  }, [draftToRestore]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chatRoomIdRef = useRef<number | null>(null);
  const lastPokeSentAtRef = useRef<number>(0);

  useEffect(() => {
    chatStore.setCurrentUserId();
    chatStore.subscribeToMessages();

    if (selectedChatRoom) {
      chatRoomIdRef.current = selectedChatRoom.chatRoomId;
      initializeChatRoom();
    }

    return () => {
      // 화면을 나가는 것(뒤로가기, 목록 이동)은 "채팅방 나가기"가 아니다 —
      // 연결만 끊고 로컬 상태만 정리한다. 실제 나가기(leaveChatRoom)는
      // participant를 비활성화해 채팅방 목록에서 사라지게 만들므로,
      // 사용자가 명시적으로 "나가기"를 선택했을 때만 호출해야 한다.
      websocketStore.disconnect();
      chatStore.clearMessages();
      chatRoomIdRef.current = null;
      chatStore.unsubscribeFromMessages();
      chatStore.clearTypingState();

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [selectedChatRoom]);

  // 서버는 +00:00처럼 오프셋을 이미 포함해서 보낸다 — dayjs.utc()가 그대로
  // 파싱하므로 변형하면 안 된다(과거엔 여기서 'Z'를 덧붙이다가 "...+00:00Z"
  // 같은 잘못된 문자열을 만들어 Invalid Date가 뜨는 버그가 있었다)
  const normalizeTimestamp = (createdAt: string | undefined): string => {
    return createdAt || new Date().toISOString();
  };

  const initializeChatRoom = async () => {
    if (!selectedChatRoom) return;

    try {
      setLoading(true);
      setError(null);
      chatStore.clearMessages();

      await enterChatRoom(selectedChatRoom.chatRoomId);

      try {
        // 첫 로드는 BIGINT 최댓값 커서로 최신 메시지부터 조회 (message_id보다 작은 id를 반환)
        // JS number로는 정밀 표현이 안 되므로 문자열로 전달
        const INITIAL_MESSAGE_CURSOR = '9223372036854775807';
        const messagesData = await getOneChatRoom(
          selectedChatRoom.chatRoomId,
          INITIAL_MESSAGE_CURSOR,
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
              content: messageData.content ?? null,
              // 서버는 reactions 배열로 준다 — UI는 메시지당 반응 1개만 표시
              reaction:
                Array.isArray(messageData.reactions) &&
                messageData.reactions.length > 0
                  ? Number(messageData.reactions[0].reaction)
                  : undefined,
              isRead: Boolean(messageData.isRead),
              // 이 두 값을 안 읽으면 방을 나갔다 들어왔을 때 삭제된 메시지가
              // 빈 말풍선으로 되살아나고 "수정됨" 표시도 사라진다
              isDelete: Boolean(messageData.isDelete),
              isEdit: Boolean(messageData.isEdit),
              createdAt: normalizeTimestamp(messageData.createdAt),
              updatedAt: messageData.updatedAt
                ? normalizeTimestamp(messageData.updatedAt)
                : undefined,
            }),
          );

          transformedMessages.forEach(message => {
            chatStore.addMessage(message);
          });
        }
      } catch (messageError) {
        console.error('Failed to load messages:', messageError);
      }

      const token = accountStore.accessToken;
      websocketStore.connect(selectedChatRoom.roomKey, token);
    } catch (err) {
      setError(t('채팅방 입장에 실패했습니다.'));
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = () => {
    if (!websocketStore.isConnected || !selectedChatRoom) {
      showToast(t('연결 중입니다...'));
      return;
    }

    if (!messageText.trim()) {
      return;
    }

    try {
      // 편집 모드면 새 메시지를 보내지 않고 기존 메시지를 수정한다
      if (chatStore.editTarget) {
        const {messageId, content} = chatStore.editTarget;
        const next = messageText.trim();

        if (next !== content) {
          // 소켓이 끊긴 채로 보내면 send가 false를 돌려준다 —
          // 이때 입력/편집 상태를 지우면 사용자가 친 내용이 유실되므로 그대로 둔다
          const sent = websocketStore.sendEdit(messageId, next);
          if (!sent) {
            showToast(t('연결이 끊겨 수정하지 못했습니다. 다시 시도해주세요.'));
            return;
          }
        }

        chatStore.clearEditTarget();
        setMessageText('');
        return;
      }

      let sent: boolean;
      if (chatStore.replyTarget) {
        const originType = chatStore.replyTarget.originTarget
          ? chatStore.replyTarget.originTarget.originType
          : 'TEXT';

        const originId = chatStore.replyTarget.originTarget
          ? chatStore.replyTarget.originTarget.originId
          : chatStore.replyTarget.messageId;

        sent = websocketStore.sendMessage(messageText.trim(), originId, originType);
        if (sent) {
          chatStore.trackSend(messageText.trim(), 'TEXT');
          chatStore.clearReplyTarget();
        }
      } else {
        sent = websocketStore.sendMessage(messageText.trim());
        if (sent) {
          chatStore.trackSend(messageText.trim(), 'TEXT');
        }
      }

      // 전송 실패 시 입력 내용을 유지해 재전송할 수 있게 한다
      if (!sent) {
        showToast(t('연결이 끊겨 전송하지 못했습니다. 다시 시도해주세요.'));
        return;
      }

      setMessageText('');
    } catch (err) {
      showToast(t('메시지 처리에 실패했습니다.'));
    }
  };

  const POKE_DEBOUNCE_MS = 1500;

  // 버튼의 눌림 애니메이션은 호출부(UI)가 항상 보여주고, 여기선 실제 전송만
  // 연타 방지용으로 억제한다 — 서버는 연타를 제한하지 않으므로 순수 클라이언트 책임
  const handleSendPoke = () => {
    if (!websocketStore.isConnected || !selectedChatRoom) return;

    const now = Date.now();
    if (now - lastPokeSentAtRef.current < POKE_DEBOUNCE_MS) return;
    lastPokeSentAtRef.current = now;

    if (websocketStore.sendPoke()) {
      chatStore.trackSend(null, 'POKE');
    }
  };

  const handleSendMedia = async (fileUri: string, mimeType: string) => {
    if (!websocketStore.isConnected || !selectedChatRoom) {
      showToast(t('연결 중입니다...'));
      return;
    }

    const messageType = mimeType.startsWith('video/') ? 'VIDEO' : 'IMAGE';

    try {
      const mediaKey = await uploadChatMediaToS3(fileUri, mimeType);
      // S3 업로드(await) 동안 소켓이 닫혔을 수 있으므로 전송 성공 여부를 확인한다.
      // 무시하면 업로드는 됐는데 메시지는 조용히 사라진다.
      const sent = websocketStore.sendMessage(
        mediaKey,
        undefined,
        undefined,
        messageType,
      );
      if (!sent) {
        showToast(t('연결이 끊겨 전송하지 못했습니다. 다시 시도해주세요.'));
      } else {
        // 거절되면 서버 URL이 없으니 기기 안의 파일로 말풍선을 보여준다
        chatStore.trackSend(fileUri, messageType);
      }
    } catch (err) {
      showToast(t('파일을 전송하지 못했습니다.'));
    }
  };

  const handleTyping = useCallback(() => {
    if (!selectedChatRoom) return;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    websocketStore.sendTyping();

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
    handleSendMedia,
    handleSendPoke,
    handleMessageTextChange,
    initializeChatRoom,
  };
};
