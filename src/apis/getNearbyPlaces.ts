import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import type {LocationOption} from '@/statics/data/modalData';

// 주변 장소 - 서버가 카카오 5개 카테고리(음식점·카페·관광명소·문화시설·지하철역)를 합쳐 중복 제거·거리순으로 준다
export const getNearbyPlaces = async (
  latitude: number,
  longitude: number,
): Promise<LocationOption[]> => {
  const response = await axiosInstance1.get(API.GET_NEARBY_PLACES, {
    params: {x: longitude, y: latitude, radius: 1000},
    // 서버가 응답하지 않으면 iOS 기본 60초 대신 10초 뒤 대체 목록을 보여준다
    timeout: 10000,
  });
  return response.data.data.places;
};
