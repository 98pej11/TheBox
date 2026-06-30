import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, DUMMY_POSTS} from './dummyData';

export const getPost = async (tab: string) => {
  try {
    const response = await axiosInstance1.get(API.GET_MY_POSTS(tab));
    const data = response.data.data;
    if (USE_DUMMY_DATA && (!data || (Array.isArray(data) && data.length === 0))) {
      return DUMMY_POSTS.results.filter(p => p.userId === 1);
    }
    return data;
  } catch {
    if (USE_DUMMY_DATA) return DUMMY_POSTS.results.filter(p => p.userId === 1);
    throw new Error('getPost failed');
  }
};
