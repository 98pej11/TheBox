import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, DUMMY_DELETED_POSTS} from './dummyData';

export const getPostDeleted = async () => {
  try {
    const response = await axiosInstance1.get(API.GET_DELETED_POSTS);
    const data = response.data.data;
    if (USE_DUMMY_DATA && (!data || data.length === 0)) {
      return DUMMY_DELETED_POSTS;
    }
    return data;
  } catch {
    if (USE_DUMMY_DATA) return DUMMY_DELETED_POSTS;
    throw new Error('getPostDeleted failed');
  }
};
