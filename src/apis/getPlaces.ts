import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export interface PlacePin {
  userId: number;
  firstName: string;
  lastName: string;
  profileImageUrl: string;
  placeId: string;
  locationName: string;
  latitude: number;
  longitude: number;
  visitCount: number;
  latestContentUrl: string;
  lastPostedAt: string;
}

// 지도 핀 목록 조회 - 나와 친구들의 게시물을 (사용자, 장소) 단위로 묶어 조회
export const getPlaces = async (): Promise<PlacePin[]> => {
  const response = await axiosInstance1.get(API.GET_PLACES);
  return response.data.data.pins;
};
