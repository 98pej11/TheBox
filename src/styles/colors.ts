/**
 * Dusk 팔레트 — 더스티 라벤더 × 살구빛 노을
 *
 * "해 지고 불 켜지기 전 10분의 색." 밤에 열어보는 아카이브라는 성격에 맞춘 저채도 방향으로,
 * 피드가 전부 사진인 앱이라 UI 색이 사진보다 튀지 않게 채도를 낮춰 잡았다.
 *
 * 규칙 세 가지:
 * 1. brand는 파스텔 원색이 아니라 한 단계 눌러 앉힌 톤이다. 파스텔 그대로는 위에 올린
 *    흰 글씨 대비가 4.5:1에 못 미친다. 파스텔 톤 자체는 다크 모드 brand와 accentSoft에서 산다.
 * 2. gradient는 글자가 얹히지 않는 면에만 쓴다(아이콘·마크·카메라 FAB). 두 파스텔을 잇는
 *    그라데이션 위에는 흰 글씨를 올릴 수 없다. 버튼과 말풍선은 단색 brand로 간다.
 * 3. accent는 라이브·온라인·리액션처럼 "지금 일어나는 일"에만 쓴다. 상시 UI에 쓰면 의미가 죽는다.
 */
export const Colors = {
  light: {
    // 기본 색상
    background: '#F6F6FA',
    text: '#20222F',
    // ⚠️ 시안값 그대로. 배경 대비 4.01:1, 입력필드 대비 3.61:1로 WCAG AA(4.5:1) 미달이다.
    // 앱에서 두 번째로 많이 쓰이는 토큰(95곳)이라 영향이 크다.
    // 색상을 유지한 채 통과시키려면 #656881(5.06 / 4.55). 디자인 결정 후 교체할 것.
    textSecondary: '#757892',
    border: '#E3E4EE',

    // 카드/컨테이너
    cardBackground: '#FFFFFF',
    unreadBackground: '#E9EAF3',

    // 입력 필드
    inputBackground: '#E9EAF3',
    inputBorder: '#CACDDE',
    placeholder: '#757892',

    // 버튼
    buttonPrimary: '#61679C',
    buttonSecondary: '#FFFFFF',
    buttonSecondaryBorder: '#CACDDE',
    buttonTextSecondary: '#757892',

    // 모달
    modalBackground: 'rgba(246, 246, 250, 0.92)',

    // 표면 단계 — background < surface < elevated
    surface: '#FFFFFF',
    elevated: '#E9EAF3',
    borderStrong: '#CACDDE',

    // 브랜드 — 1차 버튼, 활성 상태, 내 말풍선
    brand: '#61679C',
    onBrand: '#F8F8FC',

    // 액센트 — "지금 일어나는 일"에만
    accent: '#D99A7A',
    accentSoft: '#DEE0F2',

    // 그라데이션 — 글자가 얹히지 않는 면에만
    gradientFrom: '#B6BCE6',
    gradientTo: '#E9BCA2',
    onGradient: '#20222F',

    // 채팅 말풍선
    bubbleMe: '#61679C',
    bubbleMeText: '#F8F8FC',
    bubbleYou: '#E9EAF3',

    // 의미색 — 브랜드와 별개. 삭제·탈퇴 등 되돌릴 수 없는 동작에만
    danger: '#C1453C',
    onDanger: '#FFF6F5',
    dangerSoft: '#FFEBEB',
  },
  dark: {
    // 기본 색상
    background: '#101119',
    text: '#E9EAF2',
    textSecondary: '#8C90A8',
    border: '#292D3E',

    // 카드/컨테이너
    cardBackground: '#181A26',
    unreadBackground: '#212434',

    // 입력 필드
    inputBackground: '#212434',
    inputBorder: '#3B4058',
    placeholder: '#8C90A8',

    // 버튼
    buttonPrimary: '#AEB4E0',
    buttonSecondary: '#181A26',
    buttonSecondaryBorder: '#3B4058',
    buttonTextSecondary: '#8C90A8',

    // 모달
    modalBackground: 'rgba(16, 17, 25, 0.95)',

    // 표면 단계 — background < surface < elevated
    surface: '#181A26',
    elevated: '#212434',
    borderStrong: '#3B4058',

    // 브랜드 — 다크에서는 파스텔 톤이 그대로 산다
    brand: '#AEB4E0',
    onBrand: '#1A1C2A',

    // 액센트 — "지금 일어나는 일"에만
    accent: '#E3AE8E',
    accentSoft: '#242840',

    // 그라데이션 — 글자가 얹히지 않는 면에만
    gradientFrom: '#B6BCE6',
    gradientTo: '#E9BCA2',
    onGradient: '#1A1C2A',

    // 채팅 말풍선
    bubbleMe: '#AEB4E0',
    bubbleMeText: '#1A1C2A',
    bubbleYou: '#212434',

    // 의미색 — 브랜드와 별개. 삭제·탈퇴 등 되돌릴 수 없는 동작에만
    danger: '#EB9A92',
    onDanger: '#2A1315',
    dangerSoft: '#2a1416',
  },
};

export type ColorTheme = typeof Colors.light;

/**
 * useColorScheme()이 null을 주는 순간(초기 렌더)에는 라이트로 떨어뜨린다.
 * 화면마다 반복되던 `colorScheme === 'dark' ? Colors.dark : Colors.light`를 대체한다.
 */
export const getTheme = (
  colorScheme: 'light' | 'dark' | null | undefined,
): ColorTheme => (colorScheme === 'dark' ? Colors.dark : Colors.light);

/**
 * 테마와 무관하게 고정인 색 — 사진·영상·카메라 위에 얹는 요소, 모달 뒤 막, 그림자.
 * 바탕이 항상 미디어이거나 어두운 막이라 라이트/다크에서 값이 같다.
 */
export const StaticColors = {
  // 미디어 위 글자·아이콘·테두리
  onMedia: '#FFFFFF',
  onMediaMuted: 'rgba(255, 255, 255, 0.8)',
  onMediaFaint: 'rgba(255, 255, 255, 0.3)',
  // 밝은 버튼(흰 바탕) 위 글자
  onMediaInverse: '#000000',
  // 카메라·크롭 화면 바탕
  mediaBackground: '#000000',
  // 어두운 막 — 옅음(미디어 위 버튼), 기본(모달 뒤), 진함(미디어 위 라벨)
  scrimLight: 'rgba(0, 0, 0, 0.3)',
  scrim: 'rgba(0, 0, 0, 0.4)',
  scrimStrong: 'rgba(0, 0, 0, 0.7)',
  shadow: '#000000',
};
