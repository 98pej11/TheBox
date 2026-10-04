import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {FeedResponse} from '@/types/feedTypes';

// {data: {...}} envelope을 벗겨 FeedResponse를 반환
// 호출 시점 기준 지난 24시간 게시물을 사람별로 그룹핑해 조회
export const getPostsFeed = async (): Promise<FeedResponse> => {
  const response = await axiosInstance1.get(API.GET_POSTS_FEED);
  return response.data.data;
};
