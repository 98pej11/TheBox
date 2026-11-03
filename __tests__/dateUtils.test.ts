/**
 * 날짜 유틸 회귀 테스트
 *
 * 서버는 UTC로 주고 화면은 로컬로 보여준다. 이 변환이 깨지면 채팅 시간이
 * 9시간씩 밀리는데, 화면상으로는 그럴듯해 보여서 눈으로 못 잡는다.
 *
 * dayjs 플러그인(utc/timezone)은 App.tsx에서 확장한다. dateUtils 자신은
 * 확장하지 않으므로 여기서도 똑같이 확장해 준다 — 확장을 빼먹은 진입점에서는
 * toLocal()이 던지고 전 함수가 빈 문자열을 반환한다(아래 마지막 describe).
 */

// 모듈 로드 시점에 타임존이 고정돼야 한다 (dateUtils가 최상위에서 캡처한다)
process.env.TZ = 'Asia/Seoul';

import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
dayjs.extend(utc);
dayjs.extend(timezone);

import {
  formatTime,
  formatDate,
  formatRelativeTimeKo,
  formatRelativeTimeEn,
  formatPostDateTime,
  getUserTimezone,
  normalizeImageUrl,
} from '../src/utils/dateUtils';

describe('UTC → 로컬 변환 (KST +9)', () => {
  it('formatTime은 UTC를 KST 시각으로 옮긴다', () => {
    expect(formatTime('2026-09-19T14:42:00Z')).toBe('23:42');
  });

  it('자정을 넘기면 날짜도 같이 넘어간다', () => {
    // 09-19 23:00 UTC = 09-20 08:00 KST
    expect(formatDate('2026-09-19T23:00:00Z')).toBe('2026년 9월 20일');
    expect(formatTime('2026-09-19T23:00:00Z')).toBe('08:00');
  });

  it('서버가 +00:00 오프셋을 붙여 보내도 같은 결과다', () => {
    expect(formatTime('2026-09-19T14:42:00+00:00')).toBe('23:42');
  });

  it('formatPostDateTime은 날짜와 시각을 분리해 준다', () => {
    expect(formatPostDateTime('2026-09-19T05:30:00Z')).toEqual({
      date: '2026. 09. 19.',
      time: '14:30',
    });
  });

  it('getUserTimezone은 캘린더 API에 보낼 IANA 문자열을 준다', () => {
    expect(getUserTimezone()).toBe('Asia/Seoul');
  });
});

describe('상대 시간 — 한국어', () => {
  beforeEach(() => {
    jest.useFakeTimers({now: new Date('2026-09-19T12:00:00Z')});
  });
  afterEach(() => jest.useRealTimers());

  const ago = (ms: number) =>
    new Date(Date.parse('2026-09-19T12:00:00Z') - ms).toISOString();

  const MIN = 60 * 1000;
  const HOUR = 60 * MIN;
  const DAY = 24 * HOUR;

  it.each([
    ['30초 전', 30 * 1000, '방금 전'],
    ['1분 경계', 1 * MIN, '1분 전'],
    ['59분', 59 * MIN, '59분 전'],
    ['60분 경계 → 시간 단위', 60 * MIN, '1시간 전'],
    ['23시간', 23 * HOUR, '23시간 전'],
    ['24시간 경계 → 일 단위', 24 * HOUR, '1일 전'],
    ['6일', 6 * DAY, '6일 전'],
  ])('%s', (_label, delta, expected) => {
    expect(formatRelativeTimeKo(ago(delta))).toBe(expected);
  });

  it('7일이 넘으면 날짜로 떨어진다', () => {
    expect(formatRelativeTimeKo(ago(7 * DAY))).toBe('9월 12일');
  });
});

describe('상대 시간 — 영어 (알림)', () => {
  beforeEach(() => {
    jest.useFakeTimers({now: new Date('2026-09-19T12:00:00Z')});
  });
  afterEach(() => jest.useRealTimers());

  const ago = (ms: number) =>
    new Date(Date.parse('2026-09-19T12:00:00Z') - ms).toISOString();

  it.each([
    [30 * 1000, 'just now'],
    [5 * 60 * 1000, '5m'],
    [3 * 3600 * 1000, '3h'],
    [2 * 86400 * 1000, '2d'],
  ])('%sms 전 → %s', (delta, expected) => {
    expect(formatRelativeTimeEn(ago(delta))).toBe(expected);
  });

  it('7일이 넘으면 날짜로 떨어진다', () => {
    expect(formatRelativeTimeEn(ago(8 * 86400 * 1000))).toBe('Sep 11');
  });
});

describe('normalizeImageUrl — CloudFront 이중 슬래시 (백엔드 워크어라운드)', () => {
  it('경로 중간의 //를 /로 줄인다', () => {
    expect(normalizeImageUrl('https://cdn.test.com//media//a.jpg')).toBe(
      'https://cdn.test.com/media/a.jpg',
    );
  });

  it('스킴의 ://는 건드리지 않는다', () => {
    expect(normalizeImageUrl('https://cdn.test.com/a.jpg')).toBe(
      'https://cdn.test.com/a.jpg',
    );
  });

  it('정상 URL은 그대로 둔다', () => {
    expect(normalizeImageUrl('https://dev-api.joinonus.app/x.png')).toBe(
      'https://dev-api.joinonus.app/x.png',
    );
  });
});

describe('깨진 입력은 빈 문자열로 떨어진다 (화면이 죽지 않도록)', () => {
  it.each(['', 'not-a-date', 'null'])('%p', input => {
    expect(formatTime(input)).toBe('');
    expect(formatDate(input)).toBe('');
  });

  it('formatPostDateTime은 빈 쌍을 준다', () => {
    expect(formatPostDateTime('garbage')).toEqual({date: '', time: ''});
  });
});

describe('게시물 시각 — 실기기(Hermes) 환경', () => {
  // Hermes는 toLocaleString('en-US', {timeZone}) 결과("10/22/2026, 8:00:00 PM")를 new Date()로 못 읽는다.
  // dayjs timezone 플러그인(.tz)은 이 경로를 타서 오프셋이 깨지고 UTC 시각이 찍혔다 (KST에서 9시간 이전).
  const realToLocaleString = Date.prototype.toLocaleString;
  beforeAll(() => {
    // eslint-disable-next-line no-extend-native
    Date.prototype.toLocaleString = function () {
      return 'unparseable';
    };
  });
  afterAll(() => {
    // eslint-disable-next-line no-extend-native
    Date.prototype.toLocaleString = realToLocaleString;
  });

  it.each([
    ['UTC Z', '2026-10-22T11:00:00Z'],
    ['UTC +00:00', '2026-10-22T11:00:00+00:00'],
    ['KST +09:00 (생성 응답)', '2026-10-22T20:00:00+09:00'],
    ['오프셋 없는 UTC (캘린더 API)', '2026-10-22T11:00:00'],
  ])('%s → 한국 시각 20:00', (_l, input) => {
    expect(formatPostDateTime(input)).toEqual({date: '2026. 10. 22.', time: '20:00'});
  });
});
