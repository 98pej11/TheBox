import type {Dict} from '.';

// 공용 컴포넌트, 카메라·글쓰기, 위치·댓글 훅
const componentsCamera: Dict = {
  // 버튼
  '확인': {en: 'OK', ja: 'OK'},
  '설정 열기': {en: 'Open Settings', ja: '設定を開く'},
  '프로필 보기': {en: 'View profile', ja: 'プロフィールを見る'},

  // 하단 탭
  '기록': {en: 'Record', ja: '記録'},
  '메시지': {en: 'Messages', ja: 'メッセージ'},
  '전체피드': {en: 'Feed', ja: 'フィード'},
  '마이': {en: 'Me', ja: 'マイ'},

  // 포스트 카테고리 (값은 한국어로 서버에 저장, 표시만 번역)
  '여행': {en: 'Travel', ja: '旅行'},
  '가족': {en: 'Family', ja: '家族'},
  '친구': {en: 'Friends', ja: '友達'},
  '일상': {en: 'Daily life', ja: '日常'},
  '기념일 / 특별일': {en: 'Anniversary / Special day', ja: '記念日 / 特別な日'},
  '셀카': {en: 'Selfie', ja: '自撮り'},
  '자연 / 풍경': {en: 'Nature / Scenery', ja: '自然 / 風景'},
  '취미 / 라이프스타일': {en: 'Hobby / Lifestyle', ja: '趣味 / ライフスタイル'},
  '음식': {en: 'Food', ja: '食べ物'},
  '반려동물': {en: 'Pets', ja: 'ペット'},
  '기타': {en: 'Other', ja: 'その他'},

  // 선택 모달 (카테고리·태그·위치)
  '카테고리': {en: 'Category', ja: 'カテゴリー'},
  '친구 태그': {en: 'Tag friends', ja: '友達をタグ付け'},
  '위치 추가': {en: 'Add location', ja: '位置情報を追加'},
  '장소 검색...': {en: 'Search places...', ja: '場所を検索...'},
  '검색 중...': {en: 'Searching...', ja: '検索中...'},
  '검색 결과가 없습니다': {en: 'No results', ja: '検索結果がありません'},
  '주변 장소를 찾지 못했어요. 장소를 검색해 보세요': {
    en: "Couldn't find places nearby. Try searching instead",
    ja: '近くの場所が見つかりませんでした。場所を検索してみてください',
  },
  '항목이 없습니다': {en: 'Nothing here', ja: '項目がありません'},
  '현위치': {en: 'Current', ja: '現在地'},
  '주변 장소를 찾고 있어요': {en: 'Finding places nearby', ja: '近くの場所を探しています'},
  '요청이 많아 {n}초 뒤에 다시 검색할 수 있어요': {
    en: 'Too many requests. You can search again in {n}s',
    ja: 'リクエストが多いため、{n}秒後に再検索できます',
  },
  '장소 검색이 잠시 안 돼요. 잠시 뒤 다시 시도해 주세요': {
    en: "Place search isn't available right now. Please try again shortly",
    ja: '場所検索が一時的に利用できません。しばらくしてからもう一度お試しください',
  },

  // 위치 권한
  '위치 권한이 필요합니다': {en: 'Location access needed', ja: '位置情報の許可が必要です'},
  '설정에서 위치 접근을 허용해주세요': {
    en: 'Please allow location access in Settings',
    ja: '設定で位置情報へのアクセスを許可してください',
  },

  // 컴포넌트
  '첨부한 사진 삭제': {en: 'Remove attached photo', ja: '添付した写真を削除'},
  '사진 첨부': {en: 'Attach photo', ja: '写真を添付'},
  '비밀번호 가리기': {en: 'Hide password', ja: 'パスワードを隠す'},
  '비밀번호 보기': {en: 'Show password', ja: 'パスワードを表示'},
  '새 메시지': {en: 'New message', ja: '新着メッセージ'},
  '불러오는 중': {en: 'Loading', ja: '読み込み中'},
  '이미지가 없습니다.': {en: 'No image.', ja: '画像がありません。'},

  // 카메라 (영어 원문은 기존 화면 그대로)
  '카메라 권한이 필요해요.': {
    en: 'Camera permission is required.',
    ja: 'カメラへのアクセス許可が必要です。',
  },
  '다시 찍기': {en: 'retake', ja: '撮り直す'},
  '올리기': {en: 'upload', ja: '投稿する'},
  // 화면에서 대문자로 바꿔 보여준다 (PHOTO / VIDEO)

  // 새 게시물
  '미디어 파일이 없습니다.': {en: 'No media file.', ja: 'メディアファイルがありません。'},
  '내용을 입력하세요...': {en: 'add the content...', ja: '本文を入力...'},
  '업로드': {en: 'Upload', ja: '投稿'},
  '위시리스트 완료 처리만 실패했습니다': {
    en: "Couldn't mark the wishlist item as done",
    ja: 'ウィッシュリストの完了処理だけ失敗しました',
  },
  '사진은 정상적으로 게시됐습니다. 위시리스트 항목은 그대로 남아 있으니 잠시 후 다시 시도해주세요.': {
    en: 'Your photo was posted. The wishlist item is still there, so please try again in a moment.',
    ja: '写真は投稿されました。ウィッシュリストの項目はそのまま残っているので、しばらくしてからもう一度お試しください。',
  },
  '게시글을 업로드하지 못했습니다': {en: "Couldn't upload your post", ja: '投稿をアップロードできませんでした'},
  '알 수 없는 오류': {en: 'Unknown error', ja: '不明なエラー'},

  // QR로 친구 추가
  '친구가 됐어요!': {en: "You're now friends!", ja: '友達になりました！'},
  '친구를 추가하지 못했어요.': {en: "Couldn't add friend.", ja: '友達を追加できませんでした。'},
  '친구 추가': {en: 'Add friend', ja: '友達追加'},
  'QR 스캔': {en: 'QR scan', ja: 'QRスキャン'},
  '친구 추가 중...': {en: 'Adding friend...', ja: '友達を追加中...'},

  // 댓글(DM)·반응
  '메시지를 입력해주세요.': {en: 'Please enter a message.', ja: 'メッセージを入力してください。'},
  '내 게시물에는 메시지를 보낼 수 없어요.': {
    en: "You can't send a message on your own post.",
    ja: '自分の投稿にはメッセージを送れません。',
  },
  '메시지를 보냈어요. 대화는 메시지 탭에서 이어갈 수 있어요.': {
    en: 'Message sent. Continue the chat in the Messages tab.',
    ja: 'メッセージを送りました。会話はメッセージタブで続けられます。',
  },
  '메시지 전송에 실패했습니다. 잠시 후 다시 시도해 주세요.': {
    en: "Couldn't send the message. Please try again shortly.",
    ja: 'メッセージを送信できませんでした。しばらくしてからもう一度お試しください。',
  },
  '반응 추가에 실패했습니다.': {en: "Couldn't add reaction.", ja: 'リアクションを追加できませんでした。'},
};
export default componentsCamera;
