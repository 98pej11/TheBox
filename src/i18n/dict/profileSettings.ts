import type {Dict} from '.';

// 프로필·설정·위시리스트·신고 화면 (취소·삭제·기타·고객센터 등은 다른 파일에 있음)
const profileSettings: Dict = {
  // 프로필 메뉴·버튼
  '계정 관리': {en: 'Account', ja: 'アカウント管理'},
  '최근 삭제된 게시물': {en: 'Recently deleted', ja: '最近削除した投稿'},
  '로그아웃': {en: 'Log out', ja: 'ログアウト'},
  '프로필 관리': {en: 'Edit profile', ja: 'プロフィール'},
  '친구 관리': {en: 'Friends', ja: '友達'},
  '위시리스트': {en: 'Wishlist', ja: 'ウィッシュ'},
  '생성 중...': {en: 'Creating...', ja: '作成中...'},
  '메세지 보내기': {en: 'Message', ja: 'メッセージ'},
  '더 보기': {en: 'More', ja: 'その他'},

  // 차단 (상대에게는 알리지 않는다 — 차단당한 쪽 화면은 친구 삭제와 같다)
  '차단하기': {en: 'Block', ja: 'ブロックする'},
  '차단': {en: 'Block', ja: 'ブロック'},
  '친구 차단': {en: 'Block friend', ja: '友達をブロック'},
  '차단하면 친구 목록에서 사라지고, 해제 전까지 다시 친구가 될 수 없어요. 상대에게는 알리지 않아요.': {
    en: "They'll be removed from your friends and can't become your friend again until you unblock them. They won't be notified.",
    ja: '友達リストから消え、解除するまで再び友達になれません。相手には通知されません。',
  },
  '차단했어요.': {en: 'Blocked.', ja: 'ブロックしました。'},
  '차단하지 못했어요. 잠시 후 다시 시도해 주세요.': {
    en: "Couldn't block. Please try again later.",
    ja: 'ブロックできませんでした。しばらくしてからもう一度お試しください。',
  },
  '이 친구를 차단할까요?': {en: 'Block this friend?', ja: 'この友達をブロックしますか？'},
  '나중에': {en: 'Not now', ja: 'あとで'},
  '사용자 차단 관리': {en: 'Blocked users', ja: 'ブロック管理'},
  '차단한 회원이 없어요': {en: 'No blocked users', ja: 'ブロックしたユーザーはいません'},
  '차단한 회원을 불러오지 못했어요': {en: "Couldn't load blocked users", ja: 'ブロックしたユーザーを読み込めませんでした'},
  '차단 해제': {en: 'Unblock', ja: 'ブロック解除'},
  '해제': {en: 'Unblock', ja: '解除'},
  '해제해도 친구로 돌아가지 않아요. 다시 친구가 되려면 초대 링크가 필요해요.': {
    en: "Unblocking won't make you friends again. You'll need a new invite link.",
    ja: '解除しても友達には戻りません。再び友達になるには招待リンクが必要です。',
  },
  '차단을 해제했어요.': {en: 'Unblocked.', ja: 'ブロックを解除しました。'},
  '차단을 해제하지 못했어요.': {en: "Couldn't unblock.", ja: 'ブロックを解除できませんでした。'},
  '완전 삭제': {en: 'Remove', ja: '完全に削除'},
  '차단 기록을 지우고, 이 사람과의 채팅방도 내 목록에서 나가요. 다시 친구가 되면 대화가 되살아나요.': {
    en: "This clears the block and leaves your chat with them. If you become friends again, the chat comes back.",
    ja: 'ブロック記録を消し、この人とのチャットからも退出します。再び友達になるとトークが戻ります。',
  },
  '삭제했어요.': {en: 'Removed.', ja: '削除しました。'},
  '삭제하지 못했어요. 잠시 후 다시 시도해 주세요.': {
    en: "Couldn't remove. Please try again later.",
    ja: '削除できませんでした。しばらくしてからもう一度お試しください。',
  },
  '차단한 회원이에요. 계정 관리 > 사용자 차단 관리에서 해제한 뒤 다시 시도하세요.': {
    en: "You've blocked this user. Unblock them in Account > Blocked users, then try again.",
    ja: 'ブロックしたユーザーです。アカウント管理 > ブロック管理で解除してから、もう一度お試しください。',
  },
  '채팅방을 열지 못했어요. 잠시 후 다시 시도해 주세요.': {
    en: "Couldn't open the chat. Please try again later.",
    ja: 'チャットを開けませんでした。しばらくしてからもう一度お試しください。',
  },

  // 프로필 수정
  '사진 수정': {en: 'Change photo', ja: '写真を変更'},
  '저장': {en: 'Save', ja: '保存'},
  '프로필 저장에 실패했습니다.': {en: "Couldn't save your profile.", ja: 'プロフィールを保存できませんでした。'},

  // 친구 추가
  '초대 코드를 불러오지 못했습니다.': {en: "Couldn't load the invite code.", ja: '招待コードを読み込めませんでした。'},
  '링크가 클립보드에 복사되었습니다.': {en: 'Link copied to clipboard.', ja: 'リンクをコピーしました。'},
  '복사됨!': {en: 'Copied!', ja: 'コピー済み'},
  '링크': {en: 'Link', ja: 'リンク'},
  '스캔': {en: 'Scan', ja: 'スキャン'},

  // 게시물 목록
  '게시물을 불러오지 못했어요': {en: "Couldn't load posts", ja: '投稿を読み込めませんでした'},
  '잠시 후 다시 들어와 주세요.': {en: 'Please come back in a moment.', ja: 'しばらくしてからもう一度開いてください。'},
  '아직 올린 게시물이 없어요': {en: 'No posts yet', ja: 'まだ投稿はありません'},
  '나를 태그한 게시물이 없어요': {en: 'No posts tagging you', ja: 'あなたがタグ付けされた投稿はありません'},
  '친구가 게시물에 나를 태그하면 여기에 모여요.': {
    en: 'Posts where friends tag you will show up here.',
    ja: '友達があなたをタグ付けした投稿がここに表示されます。',
  },
  '첫 게시물을 올려 보세요': {en: 'Share your first post', ja: '最初の投稿をしてみましょう'},
  '오늘 있었던 일을 사진 한 장으로 남겨 봐요.': {
    en: 'Capture your day in a single photo.',
    ja: '今日の出来事を写真1枚で残しましょう。',
  },

  // 최근 삭제된 게시물
  '선택': {en: 'Select', ja: '選択'},
  '전체 선택': {en: 'Select all', ja: 'すべて選択'},
  '전체 해제': {en: 'Deselect all', ja: 'すべて解除'},
  '삭제된 게시물을 불러오는데 실패했습니다.': {en: "Couldn't load deleted posts.", ja: '削除した投稿を読み込めませんでした。'},
  '복구할 게시물을 선택해주세요.': {en: 'Select posts to restore.', ja: '復元する投稿を選択してください。'},
  '게시물 복구': {en: 'Restore posts', ja: '投稿を復元'},
  '선택된 {n}개의 게시물을 복구하시겠습니까?': {en: 'Restore {n} selected posts?', ja: '選択した{n}件の投稿を復元しますか？'},
  '복구': {en: 'Restore', ja: '復元'},
  '게시물이 복구되었습니다.': {en: 'Posts restored.', ja: '投稿を復元しました。'},
  '게시물 복구에 실패했습니다.': {en: "Couldn't restore posts.", ja: '投稿を復元できませんでした。'},
  '삭제할 게시물을 선택해주세요.': {en: 'Select posts to delete.', ja: '削除する投稿を選択してください。'},
  '영구 삭제': {en: 'Delete permanently', ja: '完全に削除'},
  '선택된 {n}개의 게시물을 영구적으로 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.': {
    en: "Permanently delete {n} selected posts? This can't be undone.",
    ja: '選択した{n}件の投稿を完全に削除しますか？この操作は取り消せません。',
  },
  '게시물이 영구 삭제되었습니다.': {en: 'Posts permanently deleted.', ja: '投稿を完全に削除しました。'},
  '게시물 삭제에 실패했습니다.': {en: "Couldn't delete posts.", ja: '投稿を削除できませんでした。'},
  '내용 없음': {en: 'No content', ja: '内容なし'},
  '최근 삭제된 게시물이 없어요': {en: 'No recently deleted posts', ja: '最近削除した投稿はありません'},
  '삭제한 게시물은 여기로 옮겨져서, 나중에 복구하거나 영구 삭제할 수 있어요.': {
    en: 'Deleted posts move here, so you can restore them or delete them permanently later.',
    ja: '削除した投稿はここに移動し、あとで復元または完全に削除できます。',
  },
  '복원': {en: 'Restore', ja: '復元'},

  // 친구 목록
  '친구 삭제': {en: 'Remove friend', ja: '友達を削除'},
  '정말 삭제하시겠습니까?': {en: 'Are you sure you want to remove them?', ja: '本当に削除しますか？'},
  '친구를 삭제하지 못했어요.': {en: "Couldn't remove friend.", ja: '友達を削除できませんでした。'},
  '친구를 삭제했어요.': {en: 'Friend removed.', ja: '友達を削除しました。'},
  '친구 검색': {en: 'search your friend', ja: '友達を検索'},
  '내 친구 ({shown}/{total})': {en: 'Your Friends ({shown}/{total})', ja: '友達 ({shown}/{total})'},
  "'{query}' 친구를 찾지 못했어요": {en: "No friends found for '{query}'", ja: '「{query}」に一致する友達はいません'},
  '초대 링크나 QR 코드로 친구를 추가해 보세요.': {
    en: 'Add friends with an invite link or QR code.',
    ja: '招待リンクやQRコードで友達を追加しましょう。',
  },

  // 신고
  '스팸·광고': {en: 'Spam / Ads', ja: 'スパム・広告'},
  '괴롭힘·욕설': {en: 'Harassment / Abuse', ja: '嫌がらせ・暴言'},
  '부적절한 내용': {en: 'Inappropriate content', ja: '不適切な内容'},
  '이 게시물을 신고하는 이유': {en: 'Why are you reporting this post?', ja: 'この投稿を通報する理由'},
  '이 메시지를 신고하는 이유': {en: 'Why are you reporting this message?', ja: 'このメッセージを通報する理由'},
  '이 사용자를 신고하는 이유': {en: 'Why are you reporting this user?', ja: 'このユーザーを通報する理由'},
  '신고할 게시물을 찾을 수 없습니다.': {en: "Couldn't find the post to report.", ja: '通報する投稿が見つかりません。'},
  '신고할 메시지를 찾을 수 없습니다.': {en: "Couldn't find the message to report.", ja: '通報するメッセージが見つかりません。'},
  '신고할 사용자를 찾을 수 없습니다.': {en: "Couldn't find the user to report.", ja: '通報するユーザーが見つかりません。'},
  '신고가 접수됐어요. 검토 후 필요한 조치를 할게요.': {
    en: "Report received. We'll review it and take action if needed.",
    ja: '通報を受け付けました。確認のうえ、必要な対応を行います。',
  },
  '신고 접수에 실패했습니다. 잠시 후 다시 시도해 주세요.': {
    en: "Couldn't submit the report. Please try again later.",
    ja: '通報を送信できませんでした。しばらくしてからもう一度お試しください。',
  },
  '상세 내용 (선택)': {en: 'Details (optional)', ja: '詳細（任意）'},
  '어떤 문제가 있었는지 알려 주세요.': {en: 'Tell us what happened.', ja: 'どのような問題があったか教えてください。'},
  '증거 사진 (선택)': {en: 'Screenshot (optional)', ja: '証拠写真（任意）'},
  '신고한 사실은 상대방에게 알려지지 않습니다.': {
    en: "The other person won't know you reported them.",
    ja: '通報したことは相手に通知されません。',
  },
  '신고하기': {en: 'Report', ja: '通報する'},
  '입력 내용을 다시 확인해 주세요.': {en: 'Please check what you entered.', ja: '入力内容をもう一度確認してください。'},

  // 계정 관리
  '알림': {en: 'Notifications', ja: '通知'},
  '알림 설정': {en: 'Notification settings', ja: '通知設定'},
  '채팅·활동 알림과 읽음 표시를 관리합니다': {
    en: 'Manage chat and activity alerts and read receipts',
    ja: 'チャット・アクティビティ通知と既読表示を管理します',
  },
  '계정': {en: 'Account', ja: 'アカウント'},
  '비밀번호 변경': {en: 'Change password', ja: 'パスワードを変更'},
  '회원 탈퇴': {en: 'Delete account', ja: '退会'},

  // 알림 설정
  '채팅 알림': {en: 'Chat notifications', ja: 'チャット通知'},
  '새 채팅 메시지 푸시 알림을 받습니다.': {
    en: 'Get push notifications for new chat messages.',
    ja: '新しいチャットメッセージのプッシュ通知を受け取ります。',
  },
  '활동 알림': {en: 'Activity notifications', ja: 'アクティビティ通知'},
  '반응, 태그, 친구 수락 알림을 받습니다.': {
    en: 'Get notified about reactions, tags and accepted friend requests.',
    ja: 'リアクション、タグ、友達承認の通知を受け取ります。',
  },
  '읽음 표시': {en: 'Read receipts', ja: '既読表示'},
  '채팅 읽음 표시를 상대에게 노출합니다. 서로 켜져 있어야 표시됩니다.': {
    en: 'Let others see when you read their messages. Shown only when both of you turn it on.',
    ja: 'チャットの既読を相手に表示します。お互いにオンのときだけ表示されます。',
  },
  '알림 설정을 불러오지 못했습니다.': {en: "Couldn't load notification settings.", ja: '通知設定を読み込めませんでした。'},
  '설정을 변경하지 못했습니다. 다시 시도해 주세요.': {
    en: "Couldn't change the setting. Please try again.",
    ja: '設定を変更できませんでした。もう一度お試しください。',
  },
  '읽음 표시는 나와 상대방이 모두 켜 두었을 때만 서로에게 보입니다.': {
    en: 'Read receipts are only shown when both you and the other person have them on.',
    ja: '既読表示は、自分と相手の両方がオンにしているときだけ表示されます。',
  },

  // 고객센터
  '문의': {en: 'Inquiry', ja: 'お問い合わせ'},
  '답변이 필요한 질문이나 문제': {en: 'A question or problem that needs a reply', ja: '回答が必要な質問や問題'},
  '의견': {en: 'Feedback', ja: 'ご意見'},
  '답변 없이 전달만 하는 의견': {en: 'Feedback that needs no reply', ja: '回答不要のご意見'},
  '오류': {en: 'Bug', ja: '不具合'},
  '제안': {en: 'Suggestion', ja: '提案'},
  '이용 방법': {en: 'How to use', ja: '使い方'},
  '앱 알림 + 이메일': {en: 'App + Email', ja: 'アプリ通知＋メール'},
  '앱 알림': {en: 'App notification', ja: 'アプリ通知'},
  '문의가 접수됐어요. 확인 후 선택하신 방법으로 답변드릴게요.': {
    en: "Inquiry received. We'll reply using the method you chose.",
    ja: 'お問い合わせを受け付けました。確認後、選択した方法でご回答します。',
  },
  '의견이 전달됐어요. 소중한 의견 감사합니다.': {
    en: 'Feedback sent. Thank you!',
    ja: 'ご意見を送信しました。ありがとうございます。',
  },
  '접수에 실패했습니다. 잠시 후 다시 시도해 주세요.': {
    en: "Couldn't submit. Please try again later.",
    ja: '送信できませんでした。しばらくしてからもう一度お試しください。',
  },
  '유형': {en: 'Type', ja: '種類'},
  '분류': {en: 'Category', ja: 'カテゴリー'},
  '내용': {en: 'Message', ja: '内容'},
  '어떤 점이 궁금하거나 불편하셨나요?': {en: 'What can we help you with?', ja: 'どんなことでお困りですか？'},
  '전하고 싶은 의견을 적어 주세요.': {en: 'Share your feedback.', ja: 'ご意見をお書きください。'},
  '사진 첨부 (선택)': {en: 'Attach photo (optional)', ja: '写真を添付（任意）'},
  '답변 받는 방법': {en: 'How to get a reply', ja: '回答の受け取り方法'},
  '앱 알림을 고르면 답변이 알림 목록에 도착합니다.': {
    en: 'If you choose app notification, the reply arrives in your notifications.',
    ja: 'アプリ通知を選ぶと、回答が通知一覧に届きます。',
  },
  '문의 보내기': {en: 'Send inquiry', ja: '問い合わせを送信'},
  '의견 보내기': {en: 'Send feedback', ja: '意見を送信'},

  // 회원 탈퇴
  '프로필과 계정 정보가 비활성화됩니다.': {
    en: 'Your profile and account info will be deactivated.',
    ja: 'プロフィールとアカウント情報が無効になります。',
  },
  '작성한 게시물과 반응, 친구 관계가 정리됩니다.': {
    en: 'Your posts, reactions and friendships will be removed.',
    ja: '投稿、リアクション、友達関係が整理されます。',
  },
  '탈퇴 후 30일 동안 계정이 보관되며, 이 기간 안에 다시 로그인하면 복구됩니다.': {
    en: 'Your account is kept for 30 days. Log in again within that time to restore it.',
    ja: '退会後30日間はアカウントが保管され、その間に再ログインすると復元されます。',
  },
  '30일이 지나면 계정이 완전히 삭제되어 복구할 수 없습니다.': {
    en: "After 30 days, your account is permanently deleted and can't be restored.",
    ja: '30日を過ぎるとアカウントは完全に削除され、復元できません。',
  },
  '비밀번호가 올바르지 않습니다.': {en: 'Incorrect password.', ja: 'パスワードが正しくありません。'},
  '회원 탈퇴에 실패했습니다. 잠시 후 다시 시도해 주세요.': {
    en: "Couldn't delete your account. Please try again later.",
    ja: '退会できませんでした。しばらくしてからもう一度お試しください。',
  },
  '정말 탈퇴하시겠어요?': {en: 'Delete your account?', ja: '本当に退会しますか？'},
  '30일 안에 다시 로그인하면 복구할 수 있고, 30일이 지나면 계정과 데이터가 완전히 삭제됩니다.': {
    en: 'You can restore it by logging in within 30 days. After that, your account and data are permanently deleted.',
    ja: '30日以内に再ログインすれば復元できます。30日を過ぎるとアカウントとデータは完全に削除されます。',
  },
  '탈퇴하기': {en: 'Delete', ja: '退会する'},
  '회원 탈퇴 전에 확인해 주세요': {en: 'Before you delete your account', ja: '退会前にご確認ください'},
  '현재 비밀번호를 입력하세요': {en: 'Enter your current password', ja: '現在のパスワードを入力'},

  // 비밀번호 변경
  '비밀번호를 바꿨어요. 다른 기기에서는 다시 로그인해 주세요.': {
    en: 'Password changed. Please log in again on your other devices.',
    ja: 'パスワードを変更しました。他の端末では再ログインしてください。',
  },
  '현재 비밀번호가 올바르지 않거나 새 비밀번호가 규칙에 맞지 않습니다.': {
    en: "Your current password is incorrect, or the new password doesn't meet the rules.",
    ja: '現在のパスワードが正しくないか、新しいパスワードが条件を満たしていません。',
  },
  '비밀번호 변경에 실패했습니다. 잠시 후 다시 시도해 주세요.': {
    en: "Couldn't change your password. Please try again later.",
    ja: 'パスワードを変更できませんでした。しばらくしてからもう一度お試しください。',
  },
  '현재 비밀번호': {en: 'Current password', ja: '現在のパスワード'},
  '새 비밀번호': {en: 'New password', ja: '新しいパスワード'},
  '현재 비밀번호와 다른 비밀번호를 입력해 주세요.': {
    en: 'Enter a password different from your current one.',
    ja: '現在とは異なるパスワードを入力してください。',
  },
  '새 비밀번호가 일치하지 않습니다.': {en: "New passwords don't match.", ja: '新しいパスワードが一致しません。'},

  // 위시리스트
  '위치를 가져오지 못했습니다': {en: "Couldn't get your location", ja: '位置情報を取得できませんでした'},
  '가고 싶은 곳/하고 싶은 것을 입력해주세요': {
    en: 'Enter a place to go or something to do',
    ja: '行きたい場所・やりたいことを入力してください',
  },
  '저장하지 못했어요. 다시 시도해 주세요.': {en: "Couldn't save. Please try again.", ja: '保存できませんでした。もう一度お試しください。'},
  '위시리스트 삭제': {en: 'Delete wish', ja: 'ウィッシュを削除'},
  '완료 없이 포기하고 삭제할까요?': {en: 'Give up and delete without completing it?', ja: '完了せずにあきらめて削除しますか？'},
  '삭제하지 못했습니다': {en: "Couldn't delete", ja: '削除できませんでした'},
  '가고 싶은 곳을 담아 보세요': {en: 'Save places you want to go', ja: '行きたい場所を追加しましょう'},
  '다녀와서 사진을 올리면 위시리스트가 완료돼요.': {
    en: 'Post a photo after you go to complete the wish.',
    ja: '行ってから写真を投稿するとウィッシュが完了します。',
  },
  '위시리스트 추가': {en: 'Add a wish', ja: 'ウィッシュを追加'},
  '+ 추가하기': {en: '+ Add', ja: '+ 追加'},
  '새 위시': {en: 'New wish', ja: '新しいウィッシュ'},
  '가고 싶은 곳/하고 싶은 것': {en: 'Place to go / thing to do', ja: '行きたい場所・やりたいこと'},
  '예: 그 피자집 가보기': {en: 'e.g. Try that pizza place', ja: '例：あのピザ屋に行く'},
  '링크 (선택)': {en: 'Link (optional)', ja: 'リンク（任意）'},
  'URL 붙여넣기': {en: 'Paste URL', ja: 'URLを貼り付け'},
  '장소 (선택)': {en: 'Place (optional)', ja: '場所（任意）'},
  '지우기': {en: 'Clear', ja: '削除'},
  '현재 위치 추가': {en: 'Add current location', ja: '現在地を追加'},
  '저장 중...': {en: 'Saving...', ja: '保存中...'},
  '📷 지금 바로 찍기': {en: '📷 Take a photo now', ja: '📷 今すぐ撮る'},
  '삭제(완료 없이 포기)': {en: 'Delete (give up)', ja: '削除（完了せずにあきらめる）'},
  // 초대 확인 화면
  '친구 초대': {en: 'Friend invite', ja: '友達招待'},
  '친구가 되면 서로의 게시물을 볼 수 있어요.': {en: "Once you're friends, you can see each other's posts.", ja: '友達になると、お互いの投稿を見られます。'},
  '추가 중...': {en: 'Adding...', ja: '追加中...'},
  '이미 친구예요.': {en: "You're already friends.", ja: 'すでに友達です。'},
  '닫기': {en: 'Close', ja: '閉じる'},
  '내 초대 링크예요. 친구에게 보내 주세요.': {en: 'This is your own invite link. Send it to a friend.', ja: 'これはあなたの招待リンクです。友達に送ってください。'},
  '초대 링크가 만료됐거나 올바르지 않아요. 친구에게 새 링크를 받아 주세요.': {en: 'This invite link has expired or is invalid. Ask your friend for a new one.', ja: '招待リンクの期限が切れているか、正しくありません。友達に新しいリンクをもらってください。'},
  '초대 정보를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.': {en: "Couldn't load the invite. Please try again later.", ja: '招待情報を読み込めませんでした。しばらくしてからもう一度お試しください。'},
  '로그인한 뒤 초대 링크를 다시 열어 주세요.': {en: 'Log in, then open the invite link again.', ja: 'ログインしてから、もう一度招待リンクを開いてください。'},
  // 금지어·회원가입
  '사용할 수 없는 표현이 있어요': {en: 'This contains words that aren\'t allowed.', ja: '使用できない表現が含まれています。'},
  '이름에 사용할 수 없는 표현이 있어요': {en: 'Your name contains words that aren\'t allowed.', ja: '名前に使用できない表現が含まれています。'},
  '인증 메일을 보내지 못했어요. 이메일을 확인하고 다시 시도해 주세요.': {
    en: "Couldn't send the verification email. Check your email address and try again.",
    ja: '認証メールを送れませんでした。メールアドレスを確認して、もう一度お試しください。',
  },
  '인증 메일을 보내지 못했어요. 잠시 뒤 다시 시도해 주세요.': {
    en: "Couldn't send the verification email. Please try again later.",
    ja: '認証メールを送れませんでした。しばらくしてからもう一度お試しください。',
  },
  '인증 코드가 맞지 않거나 만료됐어요. 다시 확인해 주세요.': {
    en: 'The code is wrong or has expired. Please check it again.',
    ja: '認証コードが正しくないか、期限が切れています。もう一度確認してください。',
  },
  '인증 코드를 확인하지 못했어요. 잠시 뒤 다시 시도해 주세요.': {
    en: "Couldn't check the code. Please try again later.",
    ja: '認証コードを確認できませんでした。しばらくしてからもう一度お試しください。',
  },
  '인증 코드를 다시 보냈어요.': {en: 'We sent you a new code.', ja: '認証コードを再送しました。'},
  '인증 코드 다시 받기': {en: 'Resend code', ja: '認証コードを再送する'},
  '보내는 중...': {en: 'Sending...', ja: '送信中...'},
  '확인 중...': {en: 'Checking...', ja: '確認中...'},
  // 위치 저장 동의
  '위치 저장 안내': {en: 'Saving your location', ja: '位置情報の保存について'},
  '게시물에 장소를 붙이면, 고른 장소(또는 현재 위치)의 이름과 좌표를 게시물과 함께 저장해요.': {
    en: 'When you add a place to a post, we save the name and coordinates of the place you picked (or your current location) with the post.',
    ja: '投稿に場所を付けると、選んだ場所（または現在地）の名前と座標を投稿と一緒に保存します。',
  },
  '저장된 위치는 내 친구에게만 보여요.': {en: 'Only your friends can see saved locations.', ja: '保存された位置は友達だけに表示されます。'},
  '주변 장소를 찾을 때 보내는 현재 위치는 저장하지 않아요.': {
    en: "Your current location sent to find nearby places isn't saved.",
    ja: '近くの場所を探すときに送る現在地は保存しません。',
  },
  '설정 > 알림 설정에서 언제든 끌 수 있어요.': {
    en: 'You can turn this off anytime in Settings > Notification settings.',
    ja: '設定 > 通知設定でいつでもオフにできます。',
  },
  '동의하고 계속': {en: 'Agree and continue', ja: '同意して続ける'},
  '동의 안 함': {en: "Don't agree", ja: '同意しない'},
  '위치 저장': {en: 'Save location', ja: '位置情報の保存'},
  '게시물에 붙인 장소의 이름과 좌표를 저장합니다. 끄면 위치 없이 올라갑니다.': {
    en: "Save the name and coordinates of places you add to posts. When off, posts are uploaded without a location.",
    ja: '投稿に付けた場所の名前と座標を保存します。オフにすると位置なしで投稿されます。',
  },
};
export default profileSettings;
