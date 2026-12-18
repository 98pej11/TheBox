import type {Dict} from '.';

// 채팅·알림 화면
const chatNotifications: Dict = {
  // 공통 버튼
  '취소': {en: 'Cancel', ja: 'キャンセル'},
  '삭제': {en: 'Delete', ja: '削除'},
  '수정': {en: 'Edit', ja: '編集'},
  '복사': {en: 'Copy', ja: 'コピー'},
  '신고': {en: 'Report', ja: '通報'},
  '다시 시도': {en: 'Try again', ja: '再試行'},
  '실행취소': {en: 'Undo', ja: '元に戻す'},

  // 채팅 목록
  '채팅': {en: 'Chats', ja: 'チャット'},
  '친구 검색...': {en: 'Search friends...', ja: '友達を検索...'},
  '대화를 시작해보세요': {en: 'Start a conversation', ja: '会話を始めましょう'},
  '나: {text}': {en: 'You: {text}', ja: '自分: {text}'},
  '사진': {en: 'Photo', ja: '写真'},
  '동영상': {en: 'Video', ja: '動画'},
  '콕': {en: 'Poke', ja: 'ツンツン'},
  '채팅 목록을 불러오지 못했어요': {en: "Couldn't load chats", ja: 'チャットを読み込めませんでした'},
  '인터넷 연결을 확인하고 다시 시도해 주세요.': {
    en: 'Check your internet connection and try again.',
    ja: 'インターネット接続を確認して、もう一度お試しください。',
  },
  "'{query}'와(과)의 대화가 없어요": {en: "No chats with '{query}'", ja: '「{query}」とのチャットはありません'},
  '이름을 다시 확인해 주세요.': {en: 'Please check the name.', ja: '名前をもう一度確認してください。'},
  '아직 대화가 없어요': {en: 'No chats yet', ja: 'まだチャットはありません'},
  '친구 목록에서 보내기 버튼을 눌러 첫 대화를 시작해 보세요.': {
    en: 'Tap Send on your friends list to start your first chat.',
    ja: '友達リストの送信ボタンを押して、最初のチャットを始めましょう。',
  },
  '친구 목록 보기': {en: 'View friends', ja: '友達を見る'},

  // 채팅방
  '메시지 수정 중': {en: 'Editing message', ja: 'メッセージを編集中'},
  '답글 중': {en: 'Replying', ja: '返信中'},
  '메시지를 입력하세요...': {en: 'Type a message...', ja: 'メッセージを入力...'},
  '{name}님이 입력 중': {en: '{name} is typing', ja: '{name}さんが入力中'},
  '원본 메시지': {en: 'Original message', ja: '元のメッセージ'},
  '포스트': {en: 'Post', ja: '投稿'},
  '포스트 내용': {en: 'Post content', ja: '投稿内容'},
  '삭제된 메시지입니다': {en: 'This message was deleted', ja: 'このメッセージは削除されました'},
  '수정됨': {en: 'Edited', ja: '編集済み'},
  '메시지 삭제': {en: 'Delete message', ja: 'メッセージを削除'},
  '이 메시지를 삭제할까요?': {en: 'Delete this message?', ja: 'このメッセージを削除しますか？'},
  '연결 중입니다. 잠시 후 다시 시도해 주세요.': {
    en: 'Connecting. Please try again in a moment.',
    ja: '接続中です。しばらくしてからもう一度お試しください。',
  },
  '{name}님과의 대화를 시작해보세요!': {
    en: 'Start a conversation with {name}!',
    ja: '{name}さんと会話を始めましょう！',
  },
  '대화를 시작해보세요!': {en: 'Start a conversation!', ja: '会話を始めましょう！'},
  '채팅방을 불러오는 중...': {en: 'Loading chat...', ja: 'チャットを読み込み中...'},
  '공감을 남기려면 눌러주세요': {en: 'Tap to react', ja: 'タップしてリアクション'},
  '답글 달기': {en: 'Reply', ja: '返信'},
  '사진첩': {en: 'Photo library', ja: '写真ライブラリ'},
  '카메라': {en: 'Camera', ja: 'カメラ'},
  '채팅방 입장에 실패했습니다.': {en: "Couldn't open the chat.", ja: 'チャットに入れませんでした。'},
  '연결 중입니다...': {en: 'Connecting...', ja: '接続中...'},
  '연결이 끊겨 수정하지 못했습니다. 다시 시도해주세요.': {
    en: "Connection lost, so the edit wasn't saved. Please try again.",
    ja: '接続が切れたため編集できませんでした。もう一度お試しください。',
  },
  '연결이 끊겨 전송하지 못했습니다. 다시 시도해주세요.': {
    en: "Connection lost, so it wasn't sent. Please try again.",
    ja: '接続が切れたため送信できませんでした。もう一度お試しください。',
  },
  '메시지 처리에 실패했습니다.': {en: "Couldn't process the message.", ja: 'メッセージを処理できませんでした。'},
  '파일을 전송하지 못했습니다.': {en: "Couldn't send the file.", ja: 'ファイルを送信できませんでした。'},
  '이 메시지는 수정할 수 없습니다.': {en: "This message can't be edited.", ja: 'このメッセージは編集できません。'},
  '이 메시지는 삭제할 수 없습니다.': {en: "This message can't be deleted.", ja: 'このメッセージは削除できません。'},
  '요청을 처리하지 못했습니다.': {en: "Couldn't complete the request.", ja: 'リクエストを処理できませんでした。'},

  // 알림
  '알림을 삭제했어요': {en: 'Notification deleted', ja: '通知を削除しました'},
  '알림을 삭제하지 못했어요.': {en: "Couldn't delete the notification.", ja: '通知を削除できませんでした。'},
  '문의 답변': {en: 'Reply to your inquiry', ja: 'お問い合わせへの回答'},
  '알림을 불러오지 못했어요': {en: "Couldn't load notifications", ja: '通知を読み込めませんでした'},
  '알림을 불러오는데 실패했습니다.': {en: 'Failed to load notifications.', ja: '通知の読み込みに失敗しました。'},
  '아직 알림이 없어요': {en: 'No notifications yet', ja: 'まだ通知はありません'},
  '친구의 반응이나 친구 수락 소식이 여기에 모여요.': {
    en: 'Reactions and friend request updates will show up here.',
    ja: '友達のリアクションや友達承認のお知らせがここに届きます。',
  },
  '고객센터': {en: 'Support', ja: 'サポート'},
  // 친구가 아닌 채팅방 (삭제·차단 구별 없음)
  '알 수 없음': {en: 'Unknown', ja: '不明'},
  '보낼 수 없어요': {en: "Can't send", ja: '送信できません'},
  '친구가 아니라서 메시지를 보낼 수 없어요.': {
    en: "You can't message this person because you're not friends.",
    ja: '友達ではないため、メッセージを送れません。',
  },
};
export default chatNotifications;
