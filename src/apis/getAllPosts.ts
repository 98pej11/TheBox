import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, DUMMY_POSTS} from './dummyData';

export const getAllPosts = async () => {
  try {
    const response = await axiosInstance1.get(API.GET_ALL_POSTS);
    const data = response.data;
    if (USE_DUMMY_DATA && (!data?.results || data.results.length === 0)) {
      return DUMMY_POSTS;
    }
    return data;
  } catch {
    if (USE_DUMMY_DATA) return DUMMY_POSTS;
    throw new Error('getAllPosts failed');
  }
};
