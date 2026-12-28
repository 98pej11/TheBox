/**
 * chatStore 웹소켓 이벤트 처리 회귀 테스트
 *
 * 서버 프레임 하나가 화면 상태로 바뀌는 지점. 중복 말풍선, 리액션 토글,
 * 삭제 tombstone처럼 눈으로 재현하기 번거로운 것들을 잠가 둔다.
 */

const mockAlert = jest.fn();
const mockToast = jest.fn();
jest.mock('@/stores/toastStore', () => ({showToast: (...a: any[]) => mockToast(...a)}));
jest.mock('react-native', () => ({
  Alert: {alert: (...args: any[]) => mockAlert(...args)},
}));

const mockSendRead = jest.fn();
const mockWebsocketStore = {
  addMessageHandler: jest.fn(),
  removeMessageHandler: jest.fn(),
  sendRead: (...args: any[]) => mockSendRead(...args),
  isConnected: true,
};
jest.mock('../src/stores/websocketStore', () => ({
  get websocketStore() {
    return mockWebsocketStore;
  },
}));

const mockShowToast = jest.fn();
jest.mock('../src/stores/chatToastStore', () => ({
  chatToastStore: {showNotification: (...a: any[]) => mockShowToast(...a)},
}));

jest.mock('../src/stores/friendsStore', () => ({
  friendsStore: {
    getFriendName: () => '김지수',
    getFriendImage: () => 'https://cdn/x.jpg',
  },
}));

jest.mock('../src/stores/accountStore', () => ({
  accountStore: {userId: 1},
}));

import {chatStore} from '../src/stores/chatStore';

const ME = 1;
const OTHER = 2;

/** 서버 SEND 프레임 */
const send = (over: Record<string, any> = {}) => ({
  eventType: 'SEND',
  messageId: 100,
  userId: OTHER,
  content: '안녕',
  createdAt: '2026-09-19T12:00:00Z',
  ...over,
});

beforeEach(() => {
  jest.clearAllMocks();
  chatStore.clearMessages();
  chatStore.clearTypingState();
  chatStore.clearSelectedChatRoom();
  chatStore.setReplyTarget(null);
  chatStore.setEditTarget(null);
  chatStore.currentUserId = ME;
});

describe('SEND — 새 메시지', () => {
  it('메시지를 담고 내 메시지 여부를 표시한다', () => {
    chatStore.handleWebSocketMessage(send());
    chatStore.handleWebSocketMessage(send({messageId: 101, userId: ME}));

    expect(chatStore.messages).toHaveLength(2);
    expect(chatStore.messages[0].isMyMessage).toBe(false);
    expect(chatStore.messages[1].isMyMessage).toBe(true);
  });

  it('같은 messageId가 다시 와도 말풍선이 두 개가 되지 않는다', () => {
    chatStore.handleWebSocketMessage(send());
    chatStore.handleWebSocketMessage(send({content: '재전송'}));

    expect(chatStore.messages).toHaveLength(1);
    expect(chatStore.messages[0].content).toBe('안녕');
  });

  it('늦게 도착한 과거 메시지도 시간순으로 꽂힌다', () => {
    chatStore.handleWebSocketMessage(send({messageId: 2, createdAt: '2026-09-19T12:05:00Z'}));
    chatStore.handleWebSocketMessage(send({messageId: 1, createdAt: '2026-09-19T12:00:00Z'}));

    expect(chatStore.messages.map(m => m.messageId)).toEqual([1, 2]);
  });

  it('방을 보고 있으면 상대 메시지를 즉시 읽음 처리한다', () => {
    chatStore.setSelectedChatRoom({} as any);
    chatStore.handleWebSocketMessage(send({messageId: 55}));

    expect(mockSendRead).toHaveBeenCalledWith([55]);
  });

  it('내 메시지는 읽음 처리를 보내지 않는다', () => {
    chatStore.setSelectedChatRoom({} as any);
    chatStore.handleWebSocketMessage(send({userId: ME}));

    expect(mockSendRead).not.toHaveBeenCalled();
  });

  it('createdAt이 없으면 현재 시각으로 채운다 (Invalid Date 방지)', () => {
    chatStore.handleWebSocketMessage(send({createdAt: undefined}));

    expect(Number.isNaN(Date.parse(chatStore.messages[0].createdAt))).toBe(false);
  });
});

describe('인앱 토스트', () => {
  it('방이 닫혀 있으면 상대 메시지를 토스트로 띄운다', () => {
    chatStore.handleWebSocketMessage(send({roomKey: 'r1'}));

    expect(mockShowToast).toHaveBeenCalledWith(
      expect.objectContaining({roomKey: 'r1', userName: '김지수', content: '안녕'}),
    );
  });

  it('방이 열려 있으면 띄우지 않는다', () => {
    chatStore.setSelectedChatRoom({} as any);
    chatStore.handleWebSocketMessage(send());

    expect(mockShowToast).not.toHaveBeenCalled();
  });

  it('내가 보낸 메시지는 띄우지 않는다 (서버가 나에게도 브로드캐스트한다)', () => {
    chatStore.handleWebSocketMessage(send({userId: ME}));

    expect(mockShowToast).not.toHaveBeenCalled();
  });

  it('콕은 본문 대신 "콕"으로 띄운다', () => {
    chatStore.handleWebSocketMessage({
      eventType: 'POKE',
      messageId: 7,
      userId: OTHER,
      createdAt: '2026-09-19T12:00:00Z',
    });

    expect(mockShowToast).toHaveBeenCalledWith(
      expect.objectContaining({content: '콕'}),
    );
  });
});

describe('POKE — 콕', () => {
  const poke = (over: Record<string, any> = {}) => ({
    eventType: 'POKE',
    messageId: 7,
    userId: OTHER,
    createdAt: '2026-09-19T12:00:00Z',
    ...over,
  });

  it('새 콕은 POKE 타입 말풍선으로 들어간다', () => {
    chatStore.handleWebSocketMessage(poke());

    expect(chatStore.messages).toHaveLength(1);
    expect(chatStore.messages[0].messageType).toBe('POKE');
  });

  it('같은 콕을 다시 받으면 말풍선을 늘리지 않고 시각만 갱신한다', () => {
    chatStore.handleWebSocketMessage(poke());
    chatStore.handleWebSocketMessage(poke({updatedAt: '2026-09-19T12:09:00Z'}));

    expect(chatStore.messages).toHaveLength(1);
    expect(chatStore.messages[0].updatedAt).toBe('2026-09-19T12:09:00Z');
  });

  it('messageId가 없으면 무시한다', () => {
    chatStore.handleWebSocketMessage(poke({messageId: undefined}));

    expect(chatStore.messages).toHaveLength(0);
  });
});

describe('REACTION — 서버 토글 규칙', () => {
  beforeEach(() => chatStore.handleWebSocketMessage(send()));

  it('리액션을 붙인다', () => {
    chatStore.handleWebSocketMessage({eventType: 'REACTION', messageId: 100, reaction: 3});

    expect(chatStore.messages[0].reaction).toBe(3);
  });

  it('isDelete=true면 리액션을 떼어낸다', () => {
    chatStore.handleWebSocketMessage({eventType: 'REACTION', messageId: 100, reaction: 3});
    chatStore.handleWebSocketMessage({
      eventType: 'REACTION', messageId: 100, reaction: 3, isDelete: true,
    });

    expect(chatStore.messages[0].reaction).toBeUndefined();
  });

  it('없는 메시지에 대한 리액션은 조용히 무시한다', () => {
    expect(() =>
      chatStore.handleWebSocketMessage({eventType: 'REACTION', messageId: 999, reaction: 1}),
    ).not.toThrow();
  });
});

describe('EDIT / DELETE', () => {
  beforeEach(() => chatStore.handleWebSocketMessage(send()));

  it('EDIT은 본문을 갈아끼우고 수정됨 표시를 켠다', () => {
    chatStore.handleWebSocketMessage({eventType: 'EDIT', messageId: 100, content: '고쳤음'});

    expect(chatStore.messages[0].content).toBe('고쳤음');
    expect(chatStore.messages[0].isEdit).toBe(true);
  });

  it('수정 중이던 메시지가 반영되면 편집 모드가 풀린다', () => {
    chatStore.setEditTarget(chatStore.messages[0]);
    chatStore.handleWebSocketMessage({eventType: 'EDIT', messageId: 100, content: 'x'});

    expect(chatStore.editTarget).toBeNull();
  });

  it('DELETE는 지우지 않고 tombstone으로 남긴다', () => {
    chatStore.handleWebSocketMessage({eventType: 'DELETE', messageId: 100});

    expect(chatStore.messages).toHaveLength(1);
    expect(chatStore.messages[0].isDelete).toBe(true);
  });

  it('삭제된 메시지를 답글/수정 대상으로 잡고 있었으면 풀어준다', () => {
    chatStore.setReplyTarget(chatStore.messages[0]);
    chatStore.handleWebSocketMessage({eventType: 'DELETE', messageId: 100});
    expect(chatStore.replyTarget).toBeNull();

    chatStore.setEditTarget(chatStore.messages[0]);
    chatStore.handleWebSocketMessage({eventType: 'DELETE', messageId: 100});
    expect(chatStore.editTarget).toBeNull();
  });
});

describe('READ', () => {
  it('목록에 든 messageId만 읽음으로 바꾼다', () => {
    chatStore.handleWebSocketMessage(send({messageId: 1}));
    chatStore.handleWebSocketMessage(send({messageId: 2}));

    chatStore.handleWebSocketMessage({eventType: 'READ', messageIds: [1]});

    expect(chatStore.messages.find(m => m.messageId === 1)?.isRead).toBe(true);
    expect(chatStore.messages.find(m => m.messageId === 2)?.isRead).toBeUndefined();
  });

  it('빈 목록이면 아무것도 안 한다', () => {
    chatStore.handleWebSocketMessage(send({messageId: 1}));
    chatStore.handleWebSocketMessage({eventType: 'READ', messageIds: []});

    expect(chatStore.messages[0].isRead).toBeUndefined();
  });
});

describe('TYPING', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('상대가 입력 중이면 표시한다', () => {
    chatStore.handleWebSocketMessage({eventType: 'TYPING', userId: OTHER});

    expect(chatStore.isOtherUserTyping).toBe(true);
  });

  it('내 타이핑은 표시하지 않는다', () => {
    chatStore.handleWebSocketMessage({eventType: 'TYPING', userId: ME});

    expect(chatStore.isOtherUserTyping).toBe(false);
  });

  it('3초 동안 조용하면 저절로 꺼진다', () => {
    chatStore.handleWebSocketMessage({eventType: 'TYPING', userId: OTHER});
    jest.advanceTimersByTime(3000);

    expect(chatStore.isOtherUserTyping).toBe(false);
  });

  it('계속 입력하면 타이머가 연장된다', () => {
    chatStore.handleWebSocketMessage({eventType: 'TYPING', userId: OTHER});
    jest.advanceTimersByTime(2000);
    chatStore.handleWebSocketMessage({eventType: 'TYPING', userId: OTHER});
    jest.advanceTimersByTime(2000);

    expect(chatStore.isOtherUserTyping).toBe(true);
  });

  it('그 사람의 메시지가 도착하면 즉시 꺼진다', () => {
    chatStore.handleWebSocketMessage({eventType: 'TYPING', userId: OTHER});
    chatStore.handleWebSocketMessage(send({userId: OTHER}));

    expect(chatStore.isOtherUserTyping).toBe(false);
  });
});

describe('error 프레임 — eventType 없이 {error} 만 오는 경우', () => {
  it('알려진 사유는 한국어 문구로 알린다', () => {
    chatStore.handleWebSocketMessage({error: 'Cannot edit this message'});

    expect(mockToast).toHaveBeenCalledWith('이 메시지는 수정할 수 없습니다.');
  });

  it('모르는 사유는 기본 문구로 알린다', () => {
    chatStore.handleWebSocketMessage({error: 'Something odd'});

    expect(mockToast).toHaveBeenCalledWith('요청을 처리하지 못했습니다.');
  });

  it('수정이 거부되면 편집 모드를 풀어 재전송 루프를 막는다', () => {
    chatStore.handleWebSocketMessage(send());
    chatStore.setEditTarget(chatStore.messages[0]);

    chatStore.handleWebSocketMessage({error: 'Cannot edit this message'});

    expect(chatStore.editTarget).toBeNull();
  });

  it('eventType도 error도 없으면 조용히 무시한다', () => {
    chatStore.handleWebSocketMessage({});
    chatStore.handleWebSocketMessage(null);

    expect(mockToast).not.toHaveBeenCalled();
    expect(chatStore.messages).toHaveLength(0);
  });

  it('모르는 eventType은 무시한다', () => {
    chatStore.handleWebSocketMessage({eventType: 'FUTURE_THING', messageId: 1});

    expect(chatStore.messages).toHaveLength(0);
  });
});

describe('답글 / 수정 모드는 동시에 켜지지 않는다', () => {
  beforeEach(() => chatStore.handleWebSocketMessage(send()));

  it('답글을 잡으면 수정이 풀린다', () => {
    chatStore.setEditTarget(chatStore.messages[0]);
    chatStore.setReplyTarget(chatStore.messages[0]);

    expect(chatStore.editTarget).toBeNull();
    expect(chatStore.replyTarget).not.toBeNull();
  });

  it('수정을 잡으면 답글이 풀린다', () => {
    chatStore.setReplyTarget(chatStore.messages[0]);
    chatStore.setEditTarget(chatStore.messages[0]);

    expect(chatStore.replyTarget).toBeNull();
    expect(chatStore.editTarget).not.toBeNull();
  });
});

describe('구독 관리', () => {
  it('두 번 구독해도 핸들러는 하나만 건다', () => {
    chatStore.unsubscribeFromMessages();
    chatStore.subscribeToMessages();
    chatStore.subscribeToMessages();

    expect(mockWebsocketStore.addMessageHandler).toHaveBeenCalledTimes(1);
    chatStore.unsubscribeFromMessages();
  });

  it('구독 해제는 건 핸들러를 정확히 뗀다', () => {
    chatStore.subscribeToMessages();
    const handler = mockWebsocketStore.addMessageHandler.mock.calls[0][0];

    chatStore.unsubscribeFromMessages();

    expect(mockWebsocketStore.removeMessageHandler).toHaveBeenCalledWith(handler);
  });
});

describe('NOT_FRIEND — 친구가 아니게 된 방', () => {
  const ROOM = {
    chatRoomId: 9,
    roomKey: 'k',
    userSummary: {userId: OTHER, isFriend: true, firstName: '지수', lastName: '김', profileImageUrl: 'https://cdn/x.jpg'},
    lastMessage: null,
  };
  const notFriend = {error: 'Not friends', code: 'NOT_FRIEND'};

  it('거절된 메시지를 "보낼 수 없어요"로 남기고 방을 친구 아님으로 바꾼다', () => {
    chatStore.setSelectedChatRoom({...ROOM, userSummary: {...ROOM.userSummary}});
    chatStore.trackSend('안녕', 'TEXT');

    chatStore.handleWebSocketMessage(notFriend);

    expect(chatStore.messages).toHaveLength(1);
    expect(chatStore.messages[0]).toMatchObject({content: '안녕', isMyMessage: true, failed: true});
    expect(chatStore.messages[0].messageId).toBeLessThan(0);
    expect(chatStore.selectedChatRoom?.userSummary).toEqual({
      userId: OTHER, isFriend: false, firstName: null, lastName: null, profileImageUrl: null,
    });
    expect(mockToast).not.toHaveBeenCalled();
  });

  it('이미 브로드캐스트로 돌아온 메시지는 거절된 것으로 보지 않는다', () => {
    chatStore.trackSend('첫째', 'TEXT');
    chatStore.trackSend('둘째', 'TEXT');
    chatStore.handleWebSocketMessage(send({messageId: 200, userId: ME, content: '첫째'}));

    chatStore.handleWebSocketMessage(notFriend);

    const failed = chatStore.messages.filter(m => m.failed);
    expect(failed).toHaveLength(1);
    expect(failed[0].content).toBe('둘째');
  });

  it('보낸 게 없을 때 온 NOT_FRIEND는 말풍선을 만들지 않는다', () => {
    chatStore.handleWebSocketMessage(notFriend);
    expect(chatStore.messages).toHaveLength(0);
  });
});

describe('BLOCKED_WORD — 금지어로 거절된 메시지', () => {
  const blocked = {error: 'Contains blocked words', code: 'BLOCKED_WORD'};

  it('말풍선을 남기지 않고, 안내 후 거절된 글을 입력창에 돌려줄 수 있게 한다', () => {
    chatStore.trackSend('나쁜 말', 'TEXT');

    chatStore.handleWebSocketMessage(blocked);

    expect(chatStore.messages).toHaveLength(0);
    expect(chatStore.pendingSends).toHaveLength(0);
    expect(mockToast).toHaveBeenCalledWith('사용할 수 없는 표현이 있어요');
    expect(chatStore.takeDraftToRestore()).toBe('나쁜 말');
    expect(chatStore.draftToRestore).toBeNull();
  });

  it('대기 중인 전송이 없으면(수정 거절) 안내만 한다', () => {
    chatStore.handleWebSocketMessage(blocked);
    expect(mockToast).toHaveBeenCalledWith('사용할 수 없는 표현이 있어요');
    expect(chatStore.draftToRestore).toBeNull();
  });
});
