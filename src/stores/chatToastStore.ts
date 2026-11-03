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
  private hideTimeout: ReturnType<typeof setTimeout> | null = null;
  private cleanupTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    makeAutoObservable(this, {
      hideTimeout: false,
      cleanupTimeout: false,
    } as any);
  }

  showNotification = (notification: InAppNotification) => {
    // 기존 타이머 모두 취소
    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
      this.hideTimeout = null;
    }
    if (this.cleanupTimeout) {
      clearTimeout(this.cleanupTimeout);
      this.cleanupTimeout = null;
    }

    runInAction(() => {
      this.currentNotification = notification;
      this.visible = true;
    });

    // 3초 후 자동 숨김
    this.hideTimeout = setTimeout(() => {
      this.hideNotification();
    }, 3000);
  };

  hideNotification = () => {
    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
      this.hideTimeout = null;
    }
    if (this.cleanupTimeout) {
      clearTimeout(this.cleanupTimeout);
      this.cleanupTimeout = null;
    }

    runInAction(() => {
      this.visible = false;
    });

    // 300ms 후 데이터 초기화 (애니메이션 완료 대기)
    this.cleanupTimeout = setTimeout(() => {
      runInAction(() => {
        if (!this.visible) {
          this.currentNotification = null;
        }
      });
      this.cleanupTimeout = null;
    }, 300);
  };

  clearAll = () => {
    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
      this.hideTimeout = null;
    }
    if (this.cleanupTimeout) {
      clearTimeout(this.cleanupTimeout);
      this.cleanupTimeout = null;
    }
    this.visible = false;
    this.currentNotification = null;
  };
}

export const chatToastStore = new ChatToastStore();
