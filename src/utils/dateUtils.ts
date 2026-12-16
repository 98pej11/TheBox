import dayjs from 'dayjs';
import {lang, t} from '@/i18n';

const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone;

// UTC 문자열 → 로컬 dayjs 객체
// dayjs는 파싱 실패에 예외를 던지지 않고 Invalid Date를 돌려준다. 그대로
// format()하면 화면에 "Invalid Date"라는 글자가 그대로 찍히므로, 여기서
// 던져서 각 함수의 catch가 빈 문자열로 떨어지게 한다.
const toLocal = (utcString: string) => {
  const parsed = dayjs.utc(utcString);
  if (!parsed.isValid()) {
    throw new Error(`Invalid date string: ${utcString}`);
  }
  // .tz(userTz)는 쓰지 않는다 — dayjs timezone 플러그인은 toLocaleString 결과를 new Date()로 다시 읽는데
  // Hermes(실기기)는 그 형식을 못 읽어 오프셋이 깨지고 UTC 시각이 그대로 찍힌다(KST에서 9시간 이전).
  // userTz가 곧 기기 시간대이므로 JS Date 오프셋을 쓰는 .local()로 같은 결과를 얻는다.
  return parsed.local();
};

// "HH:mm" — 채팅 메시지 시간
export const formatTime = (utcString: string): string => {
  try {
    return toLocal(utcString).format('HH:mm');
  } catch {
    return '';
  }
};

// 언어별 날짜 형식. 영어 월 이름은 dayjs 기본(영어)을 쓴다
const DATE_FORMAT = {
  full: {ko: 'YYYY년 M월 D일', en: 'MMM D, YYYY', ja: 'YYYY年M月D日'},
  monthDay: {ko: 'M월 D일', en: 'MMM D', ja: 'M月D日'},
  dots: {ko: 'YYYY. MM. DD.', en: 'MMM D, YYYY', ja: 'YYYY/MM/DD'},
};

// "2024년 3월 19일" — 채팅 날짜 구분선
export const formatDate = (utcString: string): string => {
  try {
    return toLocal(utcString).format(DATE_FORMAT.full[lang]);
  } catch {
    return '';
  }
};

// 상대 시간 (기기 언어) — 채팅방 목록
export const formatRelativeTimeKo = (utcString: string): string => {
  try {
    const date = toLocal(utcString);
    const now = dayjs();
    const diffMins = now.diff(date, 'minute');
    const diffHours = now.diff(date, 'hour');
    const diffDays = now.diff(date, 'day');

    if (diffMins < 1) return t('방금 전');
    if (diffMins < 60) return t('{n}분 전', {n: diffMins});
    if (diffHours < 24) return t('{n}시간 전', {n: diffHours});
    if (diffDays < 7) return t('{n}일 전', {n: diffDays});
    return date.format(DATE_FORMAT.monthDay[lang]);
  } catch {
    return '';
  }
};

// 상대 시간 (영어) — 알림
export const formatRelativeTimeEn = (utcString: string): string => {
  try {
    const date = toLocal(utcString);
    const now = dayjs();
    const diffMins = now.diff(date, 'minute');
    const diffHours = now.diff(date, 'hour');
    const diffDays = now.diff(date, 'day');

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    return date.format('MMM D');
  } catch {
    return '';
  }
};

// "2026. 03. 19." + "14:30" — PostDetail
export const formatPostDateTime = (utcString: string): {date: string; time: string} => {
  try {
    const local = toLocal(utcString);
    return {
      date: local.format(DATE_FORMAT.dots[lang]),
      time: local.format('HH:mm'),
    };
  } catch {
    return {date: '', time: ''};
  }
};

// 캘린더 API에 보낼 타임존 문자열
export const getUserTimezone = (): string => userTz;

// CloudFront URL의 이중 슬래시 제거 (백엔드 버그 워크어라운드)
export const normalizeImageUrl = (url: string): string =>
  url.replace(/([^:])\/\//g, '$1/');
