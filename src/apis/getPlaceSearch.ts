import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import type {LocationOption} from '@/statics/data/modalData';

// 장소 키워드 검색 - 서버가 카카오 키워드 검색을 대신 호출한다
export const getPlaceSearch = async (query: string): Promise<LocationOption[]> => {
  const response = await axiosInstance1.get(API.GET_PLACE_SEARCH, {
    params: {query, size: 15},
  });
  return response.data.data.places;
};
