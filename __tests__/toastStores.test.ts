/**
 * 인앱 토스트 스토어 회귀 테스트
 *
 * 타이머로 굴러가는 상태라 손으로 확인하기 어렵다. 특히 토스트가 연달아
 * 뜰 때 앞선 타이머가 뒤엣것을 꺼버리는 사고를 막는다.
 */
import {chatToastStore} from '../src/stores/chatToastStore';
import {sseNotificationToastStore} from '../src/stores/sseNotificationToastStore';

const chatNoti = (over = {}) => ({
  roomKey: 'r1',
  userId: 2,
  userName: '김지수',
  content: '안녕',
  messageId: 1,
  ...over,
});

const sseNoti = (over = {}) => ({
  eventType: 'POST_REACTION' as any,
  fromUserId: 2,
  fromUserName: '김지수',
  message: '반응을 남겼어요',
  postId: 10,
  ...over,
});

describe('chatToastStore', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    chatToastStore.clearAll();
  });
  afterEach(() => jest.useRealTimers());

  it('알림을 띄운다', () => {
    chatToastStore.showNotification(chatNoti());

    expect(chatToastStore.visible).toBe(true);
    expect(chatToastStore.currentNotification?.content).toBe('안녕');
  });

  it('3초 뒤 저절로 사라진다', () => {
    chatToastStore.showNotification(chatNoti());
    jest.advanceTimersByTime(3000);

    expect(chatToastStore.visible).toBe(false);
  });

  it('사라진 뒤 300ms(애니메이션)가 지나야 데이터가 비워진다', () => {
    chatToastStore.showNotification(chatNoti());
    jest.advanceTimersByTime(3000);
    expect(chatToastStore.currentNotification).not.toBeNull();

    jest.advanceTimersByTime(300);
    expect(chatToastStore.currentNotification).toBeNull();
  });

  it('연달아 뜨면 앞선 타이머가 뒤엣것을 끄지 않는다', () => {
    chatToastStore.showNotification(chatNoti({messageId: 1}));
    jest.advanceTimersByTime(2500);
    chatToastStore.showNotification(chatNoti({messageId: 2, content: '두번째'}));

    // 첫 번째의 3초 시점을 지나도 두 번째는 살아 있어야 한다
    jest.advanceTimersByTime(1000);
    expect(chatToastStore.visible).toBe(true);
    expect(chatToastStore.currentNotification?.content).toBe('두번째');

    jest.advanceTimersByTime(2000);
    expect(chatToastStore.visible).toBe(false);
  });

  it('숨긴 직후 새 알림이 오면 정리 타이머가 새 알림을 지우지 않는다', () => {
    chatToastStore.showNotification(chatNoti({content: '첫번째'}));
    chatToastStore.hideNotification();

    chatToastStore.showNotification(chatNoti({content: '두번째'}));
    jest.advanceTimersByTime(300);

    expect(chatToastStore.visible).toBe(true);
    expect(chatToastStore.currentNotification?.content).toBe('두번째');
  });

  it('clearAll은 즉시 모두 되돌린다', () => {
    chatToastStore.showNotification(chatNoti());
    chatToastStore.clearAll();

    expect(chatToastStore.visible).toBe(false);
    expect(chatToastStore.currentNotification).toBeNull();
  });
});

describe('sseNotificationToastStore', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    sseNotificationToastStore.hideNotification();
    jest.advanceTimersByTime(300);
  });
  afterEach(() => jest.useRealTimers());

  it('알림을 띄운다', () => {
    sseNotificationToastStore.showNotification(sseNoti());

    expect(sseNotificationToastStore.visible).toBe(true);
    expect(sseNotificationToastStore.currentNotification?.postId).toBe(10);
  });

  it('3초 뒤 저절로 사라진다', () => {
    sseNotificationToastStore.showNotification(sseNoti());
    jest.advanceTimersByTime(3000);

    expect(sseNotificationToastStore.visible).toBe(false);
  });

  it('연달아 뜨면 뒤엣것이 3초를 온전히 받는다', () => {
    sseNotificationToastStore.showNotification(sseNoti({message: '첫번째'}));
    jest.advanceTimersByTime(2500);
    sseNotificationToastStore.showNotification(sseNoti({message: '두번째'}));

    jest.advanceTimersByTime(1000);
    expect(sseNotificationToastStore.visible).toBe(true);
    expect(sseNotificationToastStore.currentNotification?.message).toBe('두번째');
  });

  it('POST_TAG / FRIEND_ACCEPT 같은 다른 이벤트도 그대로 담는다', () => {
    sseNotificationToastStore.showNotification(
      sseNoti({eventType: 'FRIEND_ACCEPT', postId: undefined}),
    );

    expect(sseNotificationToastStore.currentNotification?.eventType).toBe(
      'FRIEND_ACCEPT',
    );
    expect(sseNotificationToastStore.currentNotification?.postId).toBeUndefined();
  });
});
