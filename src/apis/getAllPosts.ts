import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, DUMMY_POSTS} from './dummyData';

// {data: {next, previous, results}} envelope을 벗겨 {next, previous, results}를 반환
export const getAllPosts = async (cursor?: string | null) => {
  try {
    const response = await axiosInstance1.get(API.GET_ALL_POSTS, {
      params: cursor ? {cursor} : undefined,
    });
    const data = response.data.data;
    // 더미 대체는 첫 페이지에서만 — 페이지네이션 끝의 빈 결과를 더미로 채우면 안 됨
    if (USE_DUMMY_DATA && !cursor && (!data?.results || data.results.length === 0)) {
      return DUMMY_POSTS;
    }
    return data;
  } catch {
    if (USE_DUMMY_DATA && !cursor) return DUMMY_POSTS;
    throw new Error('getAllPosts failed');
  }
};
