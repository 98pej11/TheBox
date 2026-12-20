import {getLocales} from 'expo-localization';
import dict from './dict';

export type Lang = 'ko' | 'en' | 'ja';

// iOS는 기기 언어를 바꾸면 앱을 다시 띄우므로 시작할 때 한 번만 정한다
const pickLang = (): Lang => {
  for (const {languageCode} of getLocales()) {
    if (languageCode === 'ko' || languageCode === 'en' || languageCode === 'ja') {
      return languageCode;
    }
  }
  return 'en';
};

export const lang: Lang = pickLang();

/**
 * 한국어 문구를 키로 받아 현재 언어 문구를 돌려준다. 번역이 없으면 한국어 그대로.
 * 변수는 키 안의 {n} 같은 자리에 넣는다. 예: 키 '{n}초 뒤' 에 {n: 5} 를 넘기면 '5초 뒤'
 */
export const t = (ko: string, vars?: Record<string, string | number>): string => {
  const text = lang === 'ko' ? ko : dict[ko]?.[lang] ?? ko;
  return vars
    ? text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m))
    : text;
};
