import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import type {LocationOption} from '@/statics/data/modalData';

// 장소 키워드 검색 - 서버가 카카오 키워드 검색을 대신 호출한다
export const getPlaceSearch = async (
  query: string,
  coords?: {latitude: number; longitude: number},
): Promise<LocationOption[]> => {
  const response = await axiosInstance1.get(API.GET_PLACE_SEARCH, {
    // 좌표는 선택이지만 보내면 가까운 결과가 먼저 온다
    params: {
      query,
      size: 15,
      latitude: coords?.latitude,
      longitude: coords?.longitude,
    },
    // 서버가 응답하지 않으면 iOS 기본 60초 대신 10초 뒤 대체 목록을 보여준다
    timeout: 10000,
  });
  return response.data.data.places;
};
