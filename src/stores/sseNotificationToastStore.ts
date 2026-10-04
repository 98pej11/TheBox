import {makeAutoObservable, runInAction} from 'mobx';
import {NotificationEventType} from '../types/notificationTypes';

export interface SSEToastNotification {
  eventType: NotificationEventType;
  // 문의 답변처럼 보낸 사용자가 없는 알림은 비어 있다
  fromUserId?: number;
  fromUserName: string;
  message: string;
  postId?: number;
}

class SSENotificationToastStore {
  visible: boolean = false;
  currentNotification: SSEToastNotification | null = null;
  private hideTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  showNotification = (notification: SSEToastNotification) => {
    runInAction(() => {
      if (this.hideTimeout) {
        clearTimeout(this.hideTimeout);
      }
      this.currentNotification = notification;
      this.visible = true;
      this.hideTimeout = setTimeout(() => {
        this.hideNotification();
      }, 3000);
    });
  };

  hideNotification = () => {
    runInAction(() => {
      this.visible = false;
      setTimeout(() => {
        runInAction(() => {
          this.currentNotification = null;
        });
      }, 300);
      if (this.hideTimeout) {
        clearTimeout(this.hideTimeout);
        this.hideTimeout = null;
      }
    });
  };
}

export const sseNotificationToastStore = new SSENotificationToastStore();
