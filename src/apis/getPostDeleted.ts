import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, DUMMY_DELETED_POSTS} from './dummyData';

export const getPostDeleted = async (cursor?: string | null) => {
  try {
    const response = await axiosInstance1.get(API.GET_DELETED_POSTS, {
      params: cursor ? {cursor} : undefined,
    });
    const data = response.data.data;
    if (USE_DUMMY_DATA && !cursor && (!data?.results || data.results.length === 0)) {
      return DUMMY_DELETED_POSTS;
    }
    return data;
  } catch {
    if (USE_DUMMY_DATA && !cursor) return DUMMY_DELETED_POSTS;
    throw new Error('getPostDeleted failed');
  }
};
