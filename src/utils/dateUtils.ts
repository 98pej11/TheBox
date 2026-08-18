import dayjs from 'dayjs';

const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone;

// UTC 문자열 → 로컬 dayjs 객체
const toLocal = (utcString: string) => dayjs.utc(utcString).tz(userTz);

// "HH:mm" — 채팅 메시지 시간
export const formatTime = (utcString: string): string => {
  try {
    return toLocal(utcString).format('HH:mm');
  } catch {
    return '';
  }
};

// "2024년 3월 19일" — 채팅 날짜 구분선
export const formatDate = (utcString: string): string => {
  try {
    return toLocal(utcString).format('YYYY년 M월 D일');
  } catch {
    return '';
  }
};

// 상대 시간 (한국어) — 채팅방 목록
export const formatRelativeTimeKo = (utcString: string): string => {
  try {
    const date = toLocal(utcString);
    const now = dayjs();
    const diffMins = now.diff(date, 'minute');
    const diffHours = now.diff(date, 'hour');
    const diffDays = now.diff(date, 'day');

    if (diffMins < 1) return '방금 전';
    if (diffMins < 60) return `${diffMins}분 전`;
    if (diffHours < 24) return `${diffHours}시간 전`;
    if (diffDays < 7) return `${diffDays}일 전`;
    return date.format('M월 D일');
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
      date: local.format('YYYY. MM. DD.'),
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
