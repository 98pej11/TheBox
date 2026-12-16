import {useState, useRef} from 'react';
import postStore from '@/stores/postStore';
import {showToast} from '@/stores/toastStore';
import {t} from '@/i18n';

export const useEmojiReactions = () => {
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [currentPostId, setCurrentPostId] = useState<number | null>(null);
  const [isReactionStatsOpen, setIsReactionStatsOpen] = useState(false);
  const [emojiButtonLayout, setEmojiButtonLayout] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  const emojiButtonRefs = useRef<{[key: number]: any}>({});

  // 통합된 모달 열기
  const handleEmojiButtonPress = async (postId: number) => {
    setCurrentPostId(postId);

    // 버튼 위치 측정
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
        },
      );
    }

    // 통계 데이터 로드
    setIsLoadingStats(true);
    await postStore.fetchReactionStat(postId);
    setIsLoadingStats(false);

    // 모달 열기
    setIsReactionStatsOpen(true);
  };

  // 이모지 선택 시 (모달은 닫지 않고 통계만 업데이트)
  const handleEmojiPick = async (
    emoji: string,
    iconType: number,
  ): Promise<void> => {
    if (currentPostId !== null) {
      try {
        // store 메서드 사용 - patchReaction 응답으로 reactionStat 바로 업데이트됨
        await postStore.updateReaction(currentPostId, iconType);
      } catch (error) {
        showToast(t('반응 추가에 실패했습니다.'));
      }
    }
  };

  // 통합된 모달 닫기
  const closeReactionStatsModal = () => {
    setIsReactionStatsOpen(false);
    setCurrentPostId(null);
    setEmojiButtonLayout(null);
  };

  return {
    // States
    isLoadingStats,
    currentPostId,
    isReactionStatsOpen,
    emojiButtonLayout,

    // Refs
    emojiButtonRefs,

    // Handlers
    handleEmojiButtonPress,
    handleEmojiPick,
    closeReactionStatsModal,
  };
};
