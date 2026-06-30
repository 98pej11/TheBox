import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, getDummyPostDetail} from './dummyData';

export const getPostDetail = async (postId: number) => {
  try {
    const response = await axiosInstance1.get(API.GET_POST_DETAIL(postId));
    const data = response.data.data;
    if (USE_DUMMY_DATA && !data) return getDummyPostDetail(postId);
    return data;
  } catch {
    if (USE_DUMMY_DATA) return getDummyPostDetail(postId);
    throw new Error('getPostDetail failed');
  }
};
