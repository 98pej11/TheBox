import {useEffect, useRef, useCallback} from 'react';

interface WebSocketMessage {
  eventType: string;
  userId?: number;
  roomKey?: string;
  content?: string;
  originId?: number;
  originType?: string;
  messageIds?: number[];
  reactionType?: string;
  messageId?: number;
  [key: string]: any;
}

interface UseWebSocketReturn {
  isConnected: boolean;
  enterRoom: (roomKey: string) => void;
  leaveRoom: () => void;
  sendMessage: (
    content: string,
    originId?: number | null,
    originType?: string | null,
  ) => void;
  sendTyping: () => void;
  sendReaction: (messageId: number, reactionType: string) => void;
  markAsRead: (messageIds: number[]) => void;
  editMessage: (messageId: number, content: string) => void;
}

export const useWebSocket = (
  url: string,
  userId: number,
  onMessage?: (data: WebSocketMessage) => void,
  onConnectionChange?: (connected: boolean) => void,
): UseWebSocketReturn => {
  const wsRef = useRef<WebSocket | null>(null);
  const currentRoomRef = useRef<string | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isConnectedRef = useRef<boolean>(false);
  const isMountedRef = useRef<boolean>(true);

  // 콜백 refs로 최신 상태 유지
  const onMessageRef = useRef(onMessage);
  const onConnectionChangeRef = useRef(onConnectionChange);

  useEffect(() => {
    onMessageRef.current = onMessage;
    onConnectionChangeRef.current = onConnectionChange;
  }, [onMessage, onConnectionChange]);

  const sendEvent = useCallback((payload: WebSocketMessage) => {
    console.log('📤 sendEvent 호출:', payload.eventType); // 추가

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
      console.log('✅ 전송 성공:', payload); // 추가
    } else {
      console.error(
        '❌ WebSocket is not connected, readyState:',
        wsRef.current?.readyState,
      );
    }
  }, []);

  /** 웹소켓 등록 */
  const connect = useCallback(() => {
    // 이미 연결되어 있거나 연결 중이면 무시
    if (
      wsRef.current?.readyState === WebSocket.OPEN ||
      wsRef.current?.readyState === WebSocket.CONNECTING
    ) {
      console.log('WebSocket already connected or connecting');
      return;
    }

    try {
      console.log('Creating new WebSocket connection...');
      const ws = new WebSocket(url);

      ws.onopen = () => {
        console.log('✅ WebSocket connected');
        isConnectedRef.current = true;
        onConnectionChangeRef.current?.(true);

        // REGISTER 이벤트 전송
        ws.send(JSON.stringify({eventType: 'REGISTER', userId}));
      };

      ws.onmessage = (event: any) => {
        try {
          console.log('📨 RAW 수신:', event.data); // 이거 추가
          const data = JSON.parse(event.data);
          console.log('📨 파싱:', data); // 이것도 추가
          onMessageRef.current?.(data);
        } catch (error) {
          console.error('Failed to parse message:', error);
        }
      };

      ws.onclose = event => {
        console.log('❌ WebSocket closed:', event.code, event.reason);
        isConnectedRef.current = false;
        wsRef.current = null;
        onConnectionChangeRef.current?.(false);

        // 컴포넌트가 마운트되어 있을 때만 재연결
        if (isMountedRef.current && event.code !== 1000) {
          // 1000 = 정상 종료
          console.log('🔄 Reconnecting in 3 seconds...');
          reconnectTimeoutRef.current = setTimeout(() => {
            if (isMountedRef.current) {
              connect();
            }
          }, 3000);
        }
      };

      ws.onerror = (error: any) => {
        console.error('⚠️ WebSocket error:', error);
      };

      wsRef.current = ws;
    } catch (error) {
      console.error('Failed to create WebSocket:', error);
    }
  }, [url, userId]); // onMessage, onConnectionChange 제거

  /** 웹소켓 끊기 */
  const disconnect = useCallback(() => {
    console.log('🔌 Disconnecting WebSocket...');

    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (wsRef.current) {
      // 정상 종료 코드로 닫기
      wsRef.current.close(1000, 'Component unmounted');
      wsRef.current = null;
    }

    isConnectedRef.current = false;
    onConnectionChangeRef.current?.(false);
  }, []);

  /** 채팅방 입장 */
  const enterRoom = useCallback(
    (roomKey: string) => {
      console.log('🚪 enterRoom 호출됨, roomKey:', roomKey); // 추가
      console.log('🔌 WebSocket 상태:', wsRef.current?.readyState); // 추가

      currentRoomRef.current = roomKey;
      sendEvent({eventType: 'ENTER_ROOM', userId, roomKey});
    },
    [userId, sendEvent],
  );

  /** 채팅방 퇴장 */
  const leaveRoom = useCallback(() => {
    if (currentRoomRef.current) {
      sendEvent({eventType: 'LEAVE_ROOM', userId});
      currentRoomRef.current = null;
    }
  }, [userId, sendEvent]);

  /** 메세지 전송 */
  const sendMessage = useCallback(
    (
      content: string,
      originId: number | null = null,
      originType: string | null = null,
    ) => {
      if (!currentRoomRef.current) {
        console.error('Not in a room');
        return;
      }

      const payload: WebSocketMessage = {
        eventType: 'SEND',
        userId,
        roomKey: currentRoomRef.current,
        content,
      };

      if (originId && originType) {
        payload.originId = originId;
        payload.originType = originType;
      }

      sendEvent(payload);
    },
    [userId, sendEvent],
  );

  /** 타이핑 */
  const sendTyping = useCallback(() => {
    if (!currentRoomRef.current) return;
    sendEvent({eventType: 'TYPING', userId, roomKey: currentRoomRef.current});
  }, [userId, sendEvent]);

  /** 리액션 */
  const sendReaction = useCallback(
    (messageId: number, reactionType: string) => {
      if (!currentRoomRef.current) return;
      sendEvent({
        eventType: 'REACTION',
        userId,
        roomKey: currentRoomRef.current,
        originId: messageId,
        reactionType,
      });
    },
    [userId, sendEvent],
  );

  const markAsRead = useCallback(
    (messageIds: number[]) => {
      if (!currentRoomRef.current) return;
      sendEvent({
        eventType: 'READ',
        userId,
        roomKey: currentRoomRef.current,
        messageIds,
      });
    },
    [userId, sendEvent],
  );

  const editMessage = useCallback(
    (messageId: number, content: string) => {
      if (!currentRoomRef.current) return;
      sendEvent({
        eventType: 'EDIT',
        userId,
        roomKey: currentRoomRef.current,
        messageId,
        content,
      });
    },
    [userId, sendEvent],
  );

  // 마운트 시 한 번만 연결
  useEffect(() => {
    isMountedRef.current = true;
    console.log('🚀 Mounting WebSocket...');
    connect();

    return () => {
      console.log('🛑 Unmounting WebSocket...');
      isMountedRef.current = false;
      disconnect();
    };
  }, [url, userId]); // connect, disconnect 제거

  return {
    isConnected: isConnectedRef.current,
    enterRoom,
    leaveRoom,
    sendMessage,
    sendTyping,
    sendReaction,
    markAsRead,
    editMessage,
  };
};
