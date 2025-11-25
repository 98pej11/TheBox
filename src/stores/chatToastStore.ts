import {makeAutoObservable, runInAction} from 'mobx';

interface InAppNotification {
  roomKey: string;
  userId: number;
  userName?: string;
  content: string;
  messageId: number;
  profileUrl?: string | null;
}

class ChatToastStore {
  visible: boolean = false;
  currentNotification: InAppNotification | null = null;
  private hideTimeout: NodeJS.Timeout | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  showNotification = (notification: InAppNotification) => {
    runInAction(() => {
      // 기존 타이머 취소
      if (this.hideTimeout) {
        clearTimeout(this.hideTimeout);
      }

      this.currentNotification = notification;
      this.visible = true;

      // 3초 후 자동 숨김
      this.hideTimeout = setTimeout(() => {
        this.hideNotification();
      }, 3000);

      console.log('📢 채팅 토스트 알림 표시:', notification);
    });
  };

  hideNotification = () => {
    runInAction(() => {
      this.visible = false;

      // 300ms 후 데이터 초기화
      setTimeout(() => {
        runInAction(() => {
          this.currentNotification = null;
        });
      }, 300);

      if (this.hideTimeout) {
        clearTimeout(this.hideTimeout);
        this.hideTimeout = null;
      }

      console.log('📢 채팅 토스트 알림 숨김');
    });
  };

  clearAll = () => {
    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
      this.hideTimeout = null;
    }
    this.visible = false;
    this.currentNotification = null;
  };
}

export const chatToastStore = new ChatToastStore();
