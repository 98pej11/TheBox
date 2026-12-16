import {friendsStore} from '../../stores/friendsStore';
import {formatFullName} from '@/utils/nameUtils';
import {t} from '@/i18n';

// 친구 데이터 타입 정의
interface FriendOption {
  id: number;
  name: string;
}

// 위치 데이터 타입 정의
export interface LocationOption {
  locationName: string;
  latitude: number;
  longitude: number;
  isCurrentLocation?: boolean;
}

// 카테고리 값은 한국어 그대로 서버에 저장되므로 화면에 보일 때만 이 표로 번역한다
export const CATEGORY_LABEL: Record<string, string> = {
  '여행': t('여행'),
  '가족': t('가족'),
  '친구': t('친구'),
  '일상': t('일상'),
  '기념일 / 특별일': t('기념일 / 특별일'),
  '셀카': t('셀카'),
  '자연 / 풍경': t('자연 / 풍경'),
  '취미 / 라이프스타일': t('취미 / 라이프스타일'),
  '음식': t('음식'),
  '반려동물': t('반려동물'),
  '기타': t('기타'),
};
export const categoryLabel = (c: string) => CATEGORY_LABEL[c] ?? c;

export const getModalData = () => {
  // 친구 목록을 id와 name을 포함하는 객체 배열로 변환
  const friendOptions: FriendOption[] =
    friendsStore.friendList?.map(friend => ({
      id: friend.id, // 친구의 실제 ID
      name: formatFullName(friend), // 표시될 이름
    })) || [];

  return {
    category: Object.keys(CATEGORY_LABEL),
    mention: friendOptions, // 이제 {id, name} 객체 배열
  };
};
