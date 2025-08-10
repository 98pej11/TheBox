import {useState, useRef} from 'react';
import {Alert} from 'react-native';
import postStore from '@/stores/postStore';
import {patchReaction} from '@/apis/patchReaction';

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
        console.log(`선택된 이모지: ${emoji} (iconType: ${iconType})`);

        // store 메서드 사용 - patchReaction 응답으로 reactionStat 바로 업데이트됨
        await postStore.updateReaction(currentPostId, iconType);

        console.log('✅ 반응 추가 성공');
      } catch (error) {
        console.error('❌ 반응 추가 실패:', error);
        Alert.alert('오류', '반응 추가에 실패했습니다.');
      }
    }
  };

  // 통합된 모달 닫기
  const closeReactionStatsModal = () => {
    setIsReactionStatsOpen(false);
    setCurrentPostId(null);
    setEmojiButtonLayout(null);
  };

  // 더 이상 사용하지 않는 함수들 (호환성을 위해 남겨둠)
  const handleEmojiSelectorClose = closeReactionStatsModal;

  return {
    // States
    isLoadingStats,
    currentPostId,
    isEmojiSelectorOpen: false, // 더 이상 사용하지 않지만 호환성을 위해 유지
    isReactionStatsOpen,
    emojiButtonLayout,

    // Refs
    emojiButtonRefs,

    // Handlers
    handleEmojiButtonPress,
    handleEmojiPick,
    handleEmojiSelectorClose,
    closeReactionStatsModal,
  };
};
