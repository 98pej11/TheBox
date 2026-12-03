import {makeAutoObservable} from 'mobx';

// 확인 버튼이 필요 없는 결과 알림(성공·가벼운 실패)용 하단 토스트/스낵바.
// 되돌릴 수 있는 동작이면 action(예: 실행취소)을 붙여 스낵바로 쓴다.
export interface ToastOptions {
  actionLabel?: string;
  onAction?: () => void;
  // action을 누르지 않고 사라질 때 — 실행취소를 위해 미뤄 둔 작업을 확정하는 데 쓴다
  onDismiss?: () => void;
  duration?: number;
}

export interface ToastItem extends ToastOptions {
  id: number;
  message: string;
}

class ToastStore {
  current: ToastItem | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private seq = 0;

  constructor() {
    makeAutoObservable<ToastStore, 'timer' | 'seq'>(this, {timer: false, seq: false});
  }

  show = (message: string, options: ToastOptions = {}) => {
    // 이전 토스트가 떠 있으면 확정 처리하고 교체한다 (실행취소 대기 작업이 묻히지 않도록)
    this.dismiss();
    this.current = {id: ++this.seq, message, ...options};
    const duration = options.duration ?? (options.actionLabel ? 4000 : 2500);
    this.timer = setTimeout(this.dismiss, duration);
  };

  // 사용자가 action을 눌렀을 때: onDismiss는 부르지 않는다
  pressAction = () => {
    const toast = this.current;
    this.clear();
    toast?.onAction?.();
  };

  dismiss = () => {
    const toast = this.current;
    this.clear();
    toast?.onDismiss?.();
  };

  private clear() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.current = null;
  }
}

export const toastStore = new ToastStore();
export const showToast = toastStore.show;
