import type {Dict} from '.';

// 가입·로그인, 피드·게시물, 캘린더·지도 화면
const accountPosts: Dict = {
  // 가입·로그인
  '계속': {en: 'Continue', ja: '次へ'},
  '로그인': {en: 'Sign In', ja: 'ログイン'},
  '계정 만들기': {en: 'Create an Account', ja: 'アカウント作成'},
  '생일을 알려주세요': {en: "what's your birthday", ja: '誕生日を教えてください'},
  '이메일을 알려주세요': {en: "what's your email", ja: 'メールアドレスを教えてください'},
  '이름을 알려주세요': {en: "what's your name", ja: '名前を教えてください'},
  '전화번호를 알려주세요': {en: "what's your number", ja: '電話番号を教えてください'},
  '비밀번호를 정해 주세요': {en: 'choose a password', ja: 'パスワードを設定してください'},
  '이메일 인증': {en: 'verify your email', ja: 'メールアドレスの認証'},
  '전화번호 인증': {en: 'verify your number', ja: '電話番号の認証'},
  '이메일': {en: 'Email', ja: 'メールアドレス'},
  '이름': {en: 'first name', ja: '名'},
  '성': {en: 'last name', ja: '姓'},
  '비밀번호': {en: 'password', ja: 'パスワード'},
  '비밀번호 확인': {en: 'password check', ja: 'パスワード（確認）'},
  '비밀번호가 일치하지 않아요': {en: 'Passwords do not match', ja: 'パスワードが一致しません'},
  '전화번호 또는 이메일': {en: 'Number or Email', ja: '電話番号またはメールアドレス'},
  '계속하면 아래 약관에 동의하게 됩니다.': {
    en: 'By continuing, you agree to the terms below.',
    ja: '続行すると、以下の規約に同意したことになります。',
  },
  '이용약관': {en: 'Terms of Service', ja: '利用規約'},
  '개인정보처리방침': {en: 'Privacy Policy', ja: 'プライバシーポリシー'},
  '약관 및 정책': {en: 'Terms & policies', ja: '規約とポリシー'},
  '6자리 인증 코드': {en: '6 Digit Code', ja: '6桁の認証コード'},
  '12자 이상': {en: 'At least 12 characters', ja: '12文字以上'},
  '숫자로만 이루어지지 않음': {en: 'Not only numbers', ja: '数字だけではない'},
  '이메일(로그인 아이디)을 포함하지 않음': {
    en: "Doesn't contain your email (login ID)",
    ja: 'メールアドレス（ログインID）を含まない',
  },
  '가입을 환영해요!': {en: 'Welcome aboard!', ja: 'ようこそ！'},
  '가입에 실패했습니다. 잠시 후 다시 시도해 주세요.': {
    en: "Couldn't sign up. Please try again in a moment.",
    ja: '登録できませんでした。しばらくしてからもう一度お試しください。',
  },
  '이메일과 비밀번호를 입력해주세요.': {
    en: 'Enter your email and password.',
    ja: 'メールアドレスとパスワードを入力してください。',
  },
  '다시 만나서 반가워요! 계정이 그대로 복구됐어요.': {
    en: 'Welcome back! Your account has been restored.',
    ja: 'おかえりなさい！アカウントが復元されました。',
  },
  '인터넷 연결을 확인해 주세요.': {
    en: 'Check your internet connection.',
    ja: 'インターネット接続を確認してください。',
  },
  '서버에 문제가 있어요. 잠시 뒤에 다시 시도해 주세요.': {
    en: 'Something went wrong on our end. Please try again in a moment.',
    ja: 'サーバーで問題が発生しました。しばらくしてからもう一度お試しください。',
  },
  '시도한 횟수가 많아요. 잠시 뒤에 다시 해 주세요.': {
    en: 'Too many attempts. Please try again later.',
    ja: '試行回数が多すぎます。しばらくしてからもう一度お試しください。',
  },
  '이메일 또는 비밀번호가 올바르지 않아요. 다시 입력해 주세요.': {
    en: 'Incorrect email or password. Please try again.',
    ja: 'メールアドレスまたはパスワードが正しくありません。もう一度入力してください。',
  },
  '비밀번호를 잊으셨나요?': {en: 'Forgot your password?', ja: 'パスワードをお忘れですか？'},

  // 비밀번호 찾기
  '요청이 너무 잦습니다. {n}초 후 다시 시도해 주세요.': {
    en: 'Too many requests. Try again in {n} seconds.',
    ja: 'リクエストが多すぎます。{n}秒後にもう一度お試しください。',
  },
  '요청이 너무 잦습니다. 잠시 후 다시 시도해 주세요.': {
    en: 'Too many requests. Please try again in a moment.',
    ja: 'リクエストが多すぎます。しばらくしてからもう一度お試しください。',
  },
  '올바른 이메일 형식이 아닙니다.': {
    en: 'Please enter a valid email address.',
    ja: 'メールアドレスの形式が正しくありません。',
  },
  '인증 코드 발송에 실패했습니다. 잠시 후 다시 시도해 주세요.': {
    en: "Couldn't send the code. Please try again in a moment.",
    ja: '認証コードを送信できませんでした。しばらくしてからもう一度お試しください。',
  },
  '인증 코드가 올바르지 않거나 만료되었습니다.': {
    en: 'The code is incorrect or has expired.',
    ja: '認証コードが正しくないか、有効期限が切れています。',
  },
  '인증에 실패했습니다. 잠시 후 다시 시도해 주세요.': {
    en: "Couldn't verify. Please try again in a moment.",
    ja: '認証できませんでした。しばらくしてからもう一度お試しください。',
  },
  '비밀번호를 재설정했어요. 새 비밀번호로 로그인해 주세요.': {
    en: 'Your password has been reset. Sign in with your new password.',
    ja: 'パスワードを再設定しました。新しいパスワードでログインしてください。',
  },
  '인증이 만료되었거나 비밀번호가 규칙에 맞지 않습니다. 처음부터 다시 시도해 주세요.': {
    en: "Verification expired or the password doesn't meet the rules. Please start over.",
    ja: '認証の有効期限が切れたか、パスワードが条件を満たしていません。最初からやり直してください。',
  },
  '비밀번호 재설정에 실패했습니다. 잠시 후 다시 시도해 주세요.': {
    en: "Couldn't reset your password. Please try again in a moment.",
    ja: 'パスワードを再設定できませんでした。しばらくしてからもう一度お試しください。',
  },
  '가입하신 이메일 주소를 입력하시면{br}인증 코드를 보내드릴게요.': {
    en: "Enter the email you signed up with{br}and we'll send you a code.",
    ja: '登録したメールアドレスを入力すると{br}認証コードをお送りします。',
  },
  '가입한 이메일': {en: 'Your account email', ja: '登録したメールアドレス'},
  '{email}로{br}보내드린 6자리 인증 코드를 입력해 주세요.': {
    en: 'Enter the 6-digit code{br}we sent to {email}.',
    ja: '{email}に{br}お送りした6桁の認証コードを入力してください。',
  },
  '남은 시간 {time}': {en: 'Time left {time}', ja: '残り時間 {time}'},
  '인증 시간이 만료되었습니다. 코드를 다시 받아주세요.': {
    en: 'The code has expired. Please request a new one.',
    ja: '認証時間が過ぎました。コードを再送信してください。',
  },
  '인증 코드 다시 받기': {en: 'Resend code', ja: 'コードを再送信'},
  '새로 사용할 비밀번호를 입력해 주세요.': {
    en: 'Enter your new password.',
    ja: '新しいパスワードを入力してください。',
  },
  '새 비밀번호 (12자 이상)': {
    en: 'New password (12+ characters)',
    ja: '新しいパスワード（12文字以上）',
  },
  '비밀번호는 12자 이상이어야 합니다.': {
    en: 'Password must be at least 12 characters.',
    ja: 'パスワードは12文字以上にしてください。',
  },
  '새 비밀번호 확인': {en: 'Confirm new password', ja: '新しいパスワード（確認）'},
  '비밀번호가 일치하지 않습니다.': {
    en: "Passwords don't match.",
    ja: 'パスワードが一致しません。',
  },
  '{time} 안에 완료해 주세요.': {
    en: 'Please finish within {time}.',
    ja: '{time}以内に完了してください。',
  },
  '인증이 만료되었습니다. 처음부터 다시 시도해 주세요.': {
    en: 'Verification expired. Please start over.',
    ja: '認証の有効期限が切れました。最初からやり直してください。',
  },
  '인증 코드 받기': {en: 'Get code', ja: 'コードを受け取る'},
  '인증하기': {en: 'Verify', ja: '認証する'},
  '비밀번호 재설정': {en: 'Reset password', ja: 'パスワードを再設定'},

  // 피드·게시물
  '친구 {total}명 중 {posted}명이 최근 24시간 내 게시했어요': {
    en: '{posted} of {total} friends posted in the last 24 hours',
    ja: '友達{total}人中{posted}人が24時間以内に投稿しました',
  },
  '아직 친구가 없어요': {en: 'No friends yet', ja: 'まだ友達がいません'},
  '친구를 추가하면 친구들의 하루가 여기에 모여요.': {
    en: "Add friends and their days will show up here.",
    ja: '友達を追加すると、友達の一日がここに集まります。',
  },
  '친구 추가하기': {en: 'Add friends', ja: '友達を追加'},
  '최근 24시간 내 게시물이 없어요': {
    en: 'No posts in the last 24 hours',
    ja: '24時間以内の投稿はありません',
  },
  '오늘의 첫 게시물을 올려 친구들에게 안부를 전해 보세요.': {
    en: "Share today's first post and say hi to your friends.",
    ja: '今日最初の投稿をして、友達に近況を伝えましょう。',
  },
  '사진 찍기': {en: 'Take a photo', ja: '写真を撮る'},
  '반응 보내기': {en: 'Send Reaction', ja: 'リアクションを送る'},
  '아직 최근 24시간 내 게시물이 없어요': {
    en: 'No posts in the last 24 hours yet',
    ja: 'まだ24時間以内の投稿はありません',
  },
  '메시지 보내기..': {en: 'send message..', ja: 'メッセージを送る..'},
  '게시물을 불러오는데 실패했습니다.': {
    en: "Couldn't load the post.",
    ja: '投稿を読み込めませんでした。',
  },
  '게시물 삭제': {en: 'Delete post', ja: '投稿を削除'},
  '정말로 이 게시물을 삭제하시겠습니까?': {
    en: 'Are you sure you want to delete this post?',
    ja: 'この投稿を削除してもよろしいですか？',
  },
  '게시물을 삭제했어요. 메뉴의 최근 삭제된 게시물에서 복구할 수 있어요.': {
    en: 'Post deleted. You can restore it from Recently Deleted in the menu.',
    ja: '投稿を削除しました。メニューの「最近削除した投稿」から復元できます。',
  },
  '게시물 삭제에 실패했습니다. 다시 시도해주세요.': {
    en: "Couldn't delete the post. Please try again.",
    ja: '投稿を削除できませんでした。もう一度お試しください。',
  },
  '게시물을 찾을 수 없습니다.': {en: "Post not found.", ja: '投稿が見つかりません。'},
  '알 수 없는 사용자': {en: 'Unknown user', ja: '不明なユーザー'},
  '게시물 신고': {en: 'Report post', ja: '投稿を報告'},

  // 기록(지도·캘린더)
  '지도': {en: 'Map', ja: 'マップ'},
  '캘린더': {en: 'Calendar', ja: 'カレンダー'},
  '사진이 없습니다.': {en: 'No photos.', ja: '写真はありません。'},
  '/ 5 · 내 취향': {en: '/ 5 · My taste', ja: '/ 5 · 自分の好み'},
  '다녀간 친구 · 탭하면 사진 보기': {
    en: 'Friends who visited · Tap to see photos',
    ja: '訪れた友達 · タップで写真を表示',
  },
  '다녀간 친구가 없습니다.': {
    en: 'No friends have visited yet.',
    ja: '訪れた友達はいません。',
  },
  '사용자 {id}': {en: 'user {id}', ja: 'ユーザー {id}'},
  '게시물이 없습니다.': {en: 'No posts.', ja: '投稿はありません。'},
};
export default accountPosts;
