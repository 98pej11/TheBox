interface PendingSubscription {
  destination: string;
  callback: (message: any) => void;
}

export class WebSocketManager {
  private ws: WebSocket | null = null;
  private isConnected: boolean = false;
  private subscriptions: Map<string, Set<(message: any) => void>> = new Map();
  private pendingSubscriptions: PendingSubscription[] = [];
  private wsUrl: string = '';
  private authToken: string = '';

  public onConnectionChange: ((connected: boolean) => void) | null = null;
  public onError: ((error: Event) => void) | null = null;

  connect(wsUrl: string, authToken: string) {
    console.log('=== WebSocketManager connect 시작 ===');

    if (!wsUrl.startsWith('ws')) {
      throw new Error('Invalid WebSocket URL');
    }
    if (!authToken) {
      throw new Error('Authentication token is required');
    }

    this.wsUrl = wsUrl;
    this.authToken = authToken;
    this.createConnection();
  }

  private createConnection() {
    console.log('🔄 WebSocket 연결 시도 중...');

    this.ws = new WebSocket(this.wsUrl);

    // 연결 성공
    this.ws.onopen = () => {
      console.log('🔗 WebSocket 연결 성공!');
      this.isConnected = true;
      this.onConnectionChange?.(true);

      // 연결 후 인증 메시지 전송
      this.sendAuthMessage();

      // 대기 중인 구독 처리
      this.processPendingSubscriptions();
    };

    // 메시지 수신
    this.ws.onmessage = event => {
      console.log('📩 메시지 수신:', event.data);

      try {
        const message = JSON.parse(event.data);

        // destination이 있으면 해당 구독 콜백 실행
        if (message.destination) {
          const callbacks = this.subscriptions.get(message.destination);
          if (callbacks) {
            console.log(`🔔 구독 콜백 실행: ${message.destination}`);
            callbacks.forEach(callback => callback(message));
          }
        }
      } catch (error) {
        console.error('❌ 메시지 파싱 실패:', error);
      }
    };

    // 에러 처리
    this.ws.onerror = error => {
      console.error('❌ WebSocket Error:', error);
      this.onError?.(error);
    };

    // 연결 종료
    this.ws.onclose = event => {
      console.log('🔌 WebSocket 연결 종료');
      console.log('Code:', event.code);
      this.isConnected = false;
      this.onConnectionChange?.(false);
    };
  }

  private sendAuthMessage() {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;

    const authMessage = {
      type: 'AUTH',
      token: this.authToken,
    };

    console.log('🔐 인증 메시지 전송');
    this.ws.send(JSON.stringify(authMessage));
  }

  private processPendingSubscriptions() {
    console.log('대기 중인 구독 개수:', this.pendingSubscriptions.length);

    this.pendingSubscriptions.forEach(sub => {
      this.subscribe(sub.destination, sub.callback);
    });

    this.pendingSubscriptions = [];
  }

  subscribe(destination: string, callback: (msg: any) => void) {
    console.log('=== subscribe 호출 ===');
    console.log('destination:', destination);

    if (!this.isConnected) {
      console.log(`⏳ 연결 대기 중, ${destination} 구독 큐에 저장`);
      this.pendingSubscriptions.push({destination, callback});
      return;
    }

    // 로컬 구독 등록
    if (!this.subscriptions.has(destination)) {
      this.subscriptions.set(destination, new Set());
    }
    this.subscriptions.get(destination)!.add(callback);

    // 서버에 구독 요청
    const subscribeMessage = {
      type: 'SUBSCRIBE',
      destination: destination,
    };

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(subscribeMessage));
      console.log(`✅ 구독 완료: ${destination}`);
    }
  }

  unsubscribe(destination: string) {
    console.log('=== unsubscribe 호출 ===');

    if (this.subscriptions.has(destination)) {
      this.subscriptions.delete(destination);

      // 서버에 구독 해제 요청
      const unsubscribeMessage = {
        type: 'UNSUBSCRIBE',
        destination: destination,
      };

      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify(unsubscribeMessage));
        console.log(`✅ 구독 해제: ${destination}`);
      }
    }
  }

  send(destination: string, payload: any) {
    console.log('=== send 호출 ===');

    if (
      !this.ws ||
      !this.isConnected ||
      this.ws.readyState !== WebSocket.OPEN
    ) {
      console.error('❌ WebSocket 연결이 필요함');
      return false;
    }

    try {
      const message = {
        type: 'PUBLISH',
        destination: destination,
        data: payload,
      };

      this.ws.send(JSON.stringify(message));
      console.log('✅ 메시지 전송 완료');
      return true;
    } catch (error) {
      console.error('❌ 메시지 전송 실패:', error);
      return false;
    }
  }

  disconnect() {
    console.log('=== disconnect 호출 ===');

    this.subscriptions.clear();
    this.pendingSubscriptions = [];

    if (this.ws) {
      this.ws.close(1000, 'Normal closure');
      this.ws = null;
    }

    this.isConnected = false;
    this.onConnectionChange?.(false);
  }

  isWebSocketConnected(): boolean {
    return this.isConnected && this.ws?.readyState === WebSocket.OPEN;
  }

  addPendingSubscription(destination: string, callback: (msg: any) => void) {
    this.pendingSubscriptions.push({destination, callback});
  }
}
