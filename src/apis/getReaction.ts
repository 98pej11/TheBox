import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, getDummyReaction} from './dummyData';

export const getReaction = async (postId: number) => {
  try {
    const response = await axiosInstance1.get(API.GET_REACTIONS(postId));
    const data = response.data.data;
    if (USE_DUMMY_DATA && !data) return getDummyReaction(postId);
    return data;
  } catch {
    if (USE_DUMMY_DATA) return getDummyReaction(postId);
    throw new Error('getReaction failed');
  }
};
