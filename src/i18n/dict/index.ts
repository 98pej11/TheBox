import common from './common';
import profileSettings from './profileSettings';
import chatNotifications from './chatNotifications';
import accountPosts from './accountPosts';
import componentsCamera from './componentsCamera';
import apisStores from './apisStores';

// 영역별 번역 파일을 합친다. 키는 한국어 원문, 값은 영어·일본어
export type Dict = Record<string, {en: string; ja: string}>;

const files: Dict[] = [
  common,
  profileSettings,
  chatNotifications,
  accountPosts,
  componentsCamera,
  apisStores,
];

const dict: Dict = Object.assign({}, ...files);
export default dict;
