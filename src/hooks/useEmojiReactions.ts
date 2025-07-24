import {useState, useRef} from 'react';
import {Alert} from 'react-native';
import postStore from '@/stores/postStore';
import {patchReaction} from '@/apis/patchReaction';

export const useEmojiReactions = () => {
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [currentPostId, setCurrentPostId] = useState<number | null>(null);
  const [isEmojiSelectorOpen, setIsEmojiSelectorOpen] = useState(false);
  const [isReactionStatsOpen, setIsReactionStatsOpen] = useState(false);
  const [emojiButtonLayout, setEmojiButtonLayout] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  const emojiButtonRefs = useRef<{[key: number]: any}>({});

  // 짧게 누르기: 이모지 선택 모달
  const handleEmojiButtonPress = (postId: number) => {
    const buttonRef = emojiButtonRefs.current[postId];
    if (buttonRef) {
      buttonRef.measure(
        (x: any, y: any, width: any, height: any, pageX: any, pageY: any) => {
          setEmojiButtonLayout({
            x: pageX,
            y: pageY,
            width,
            height,
          });
          setCurrentPostId(postId);
          setIsEmojiSelectorOpen(true);
        },
      );
    }
  };

  // 길게 누르기: 반응 통계 모달
  const handleEmojiButtonLongPress = async (postId: number) => {
    setCurrentPostId(postId);

    // 먼저 데이터를 미리 로드
    setIsLoadingStats(true);
    await postStore.fetchReactionStat(postId);
    setIsLoadingStats(false);

    // 로딩 완료 후 모달 열기
    setIsReactionStatsOpen(true);
  };

  // 이모지 선택 시
  const handleEmojiPick = async (
    emoji: string,
    iconType: number,
  ): Promise<void> => {
    if (currentPostId !== null) {
      try {
        console.log(`선택된 이모지: ${emoji} (iconType: ${iconType})`);

        // API 호출
        await patchReaction(currentPostId, iconType);

        console.log('✅ 반응 추가 성공');

        // 게시물 목록 새로고침하여 hasReactions 값 업데이트
        await postStore.fetchAllPosts();
      } catch (error) {
        console.error('❌ 반응 추가 실패:', error);
        Alert.alert('오류', '반응 추가에 실패했습니다.');
      }
    }

    // 모달 닫기
    setIsEmojiSelectorOpen(false);
    setCurrentPostId(null);
    setEmojiButtonLayout(null);
  };

  // 이모지 선택 모달 닫기
  const handleEmojiSelectorClose = () => {
    setIsEmojiSelectorOpen(false);
    setCurrentPostId(null);
    setEmojiButtonLayout(null);
  };

  // 반응 통계 모달 닫기
  const closeReactionStatsModal = () => {
    setIsReactionStatsOpen(false);
    setCurrentPostId(null);
  };

  return {
    // States
    isLoadingStats,
    currentPostId,
    isEmojiSelectorOpen,
    isReactionStatsOpen,
    emojiButtonLayout,

    // Refs
    emojiButtonRefs,

    // Handlers
    handleEmojiButtonPress,
    handleEmojiButtonLongPress,
    handleEmojiPick,
    handleEmojiSelectorClose,
    closeReactionStatsModal,
  };
};
