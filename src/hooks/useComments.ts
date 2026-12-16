import {useState, useRef} from 'react';
import {TextInput, Keyboard} from 'react-native';
import {createChatRoom} from '@/apis';
import {WS_BASE_URL} from '@/apis/apiEndpoints';
import {accountStore} from '@/stores/accountStore';
import {showToast} from '@/stores/toastStore';
import {t} from '@/i18n';

const SEND_TIMEOUT_MS = 10000;

// 게시물 댓글은 따로 없고 작성자에게 1:1 DM으로 보낸다 (api_spec "Post Comment → DM Flow").
// 열려 있는 채팅방 연결(websocketStore)을 건드리지 않도록 일회성 소켓으로 SEND 한 번만 보낸다.
export const sendPostDM = async (
  authorId: number,
  postId: number,
  content: string,
) => {
  const {roomKey} = await createChatRoom(authorId);
  const url = `${WS_BASE_URL}/ws/chat/${roomKey}/?token=${accountStore.accessToken}`;

  await new Promise<void>((resolve, reject) => {
    const ws = new WebSocket(url);
    const timeout = setTimeout(() => {
      ws.close();
      reject(new Error('DM 전송 시간 초과'));
    }, SEND_TIMEOUT_MS);

    ws.onopen = () => {
      ws.send(
        JSON.stringify({
          eventType: 'SEND',
          messageType: 'TEXT',
          content,
          originId: postId,
          originType: 'POST',
        }),
      );
    };
    // 서버 브로드캐스트는 보낸 사람에게도 돌아온다 — 내 SEND가 돌아오면 저장된 것으로 본다
    ws.onmessage = event => {
      let data: any;
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      if (data?.error) {
        clearTimeout(timeout);
        ws.close(1000);
        reject(new Error(data.error));
      } else if (
        data?.eventType === 'SEND' &&
        data.userId === accountStore.userId
      ) {
        clearTimeout(timeout);
        ws.close(1000);
        resolve();
      }
    };
    ws.onerror = () => {
      clearTimeout(timeout);
      reject(new Error('DM 연결 실패'));
    };
  });
};

export const useComments = () => {
  const [commentTexts, setCommentTexts] = useState<{[key: number]: string}>({});
  const [sendingPostId, setSendingPostId] = useState<number | null>(null);
  const inputRefs = useRef<{[key: number]: TextInput}>({});

  const handleCommentChange = (postId: number, text: string) => {
    setCommentTexts(prev => ({
      ...prev,
      [postId]: text,
    }));
  };

  const handleSendComment = async (postId: number, authorId: number) => {
    const commentText = commentTexts[postId]?.trim();
    if (!commentText) {
      showToast(t('메시지를 입력해주세요.'));
      return;
    }
    if (authorId === accountStore.userId) {
      showToast(t('내 게시물에는 메시지를 보낼 수 없어요.'));
      return;
    }
    if (sendingPostId !== null) {
      return;
    }

    setSendingPostId(postId);
    try {
      await sendPostDM(authorId, postId, commentText);
      setCommentTexts(prev => ({
        ...prev,
        [postId]: '',
      }));
      Keyboard.dismiss();
      showToast(t('메시지를 보냈어요. 대화는 메시지 탭에서 이어갈 수 있어요.'));
    } catch (error) {
      // 입력한 내용은 지우지 않아 다시 보낼 수 있게 둔다
      showToast(t('메시지 전송에 실패했습니다. 잠시 후 다시 시도해 주세요.'));
    } finally {
      setSendingPostId(null);
    }
  };

  return {
    commentTexts,
    inputRefs,
    sendingPostId,
    handleCommentChange,
    handleSendComment,
  };
};
