import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {FeedResponse} from '@/types/feedTypes';
import {USE_DUMMY_DATA, DUMMY_FEED} from './dummyData';

// {data: {...}} envelope을 벗겨 FeedResponse를 반환
// 호출 시점 기준 지난 24시간 게시물을 사람별로 그룹핑해 조회
export const getPostsFeed = async (): Promise<FeedResponse> => {
  try {
    const response = await axiosInstance1.get(API.GET_POSTS_FEED);
    const data = response.data.data;
    if (USE_DUMMY_DATA && (!data || !data.members || data.members.length === 0)) {
      return DUMMY_FEED;
    }
    return data;
  } catch {
    if (USE_DUMMY_DATA) return DUMMY_FEED;
    throw new Error('getPostsFeed failed');
  }
};
