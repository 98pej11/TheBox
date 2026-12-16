import type {Dict} from '.';

// 여러 화면에서 같이 쓰는 문구와 날짜
const common: Dict = {
  '방금 전': {en: 'just now', ja: 'たった今'},
  '{n}분 전': {en: '{n}m ago', ja: '{n}分前'},
  '{n}시간 전': {en: '{n}h ago', ja: '{n}時間前'},
  '{n}일 전': {en: '{n}d ago', ja: '{n}日前'},
  // App.tsx 상단 헤더
  '비밀번호 찾기': {en: 'Find password', ja: 'パスワードを探す'},
  '프로필 수정': {en: 'Edit', ja: 'プロフィール編集'},
  '새 게시물': {en: 'New Post', ja: '新しい投稿'},
  '게시물': {en: 'Post Detail', ja: '投稿'},
  '친한 친구 추가하기': {en: 'Add Your Bestfriend', ja: '親友を追加'},
  '뒤로 가기': {en: 'Back', ja: '戻る'},
};
export default common;
