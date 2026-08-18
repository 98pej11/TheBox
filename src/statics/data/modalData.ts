import {friendsStore} from '../../stores/friendsStore';
import {formatFullName} from '@/utils/nameUtils';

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

export const getModalData = () => {
  // 친구 목록을 id와 name을 포함하는 객체 배열로 변환
  const friendOptions: FriendOption[] =
    friendsStore.friendList?.map(friend => ({
      id: friend.id, // 친구의 실제 ID
      name: formatFullName(friend), // 표시될 이름
    })) || [];

  const locationOptions: LocationOption[] = [
    {
      locationName: '현재 위치',
      latitude: 0,
      longitude: 0,
      isCurrentLocation: true,
    },
  ];

  return {
    category: [
      '여행',
      '가족',
      '친구',
      '일상',
      '기념일 / 특별일',
      '셀카',
      '자연 / 풍경',
      '취미 / 라이프스타일',
      '음식',
      '반려동물',
      '기타',
    ],
    mention: friendOptions, // 이제 {id, name} 객체 배열
    location: locationOptions,
  };
};
