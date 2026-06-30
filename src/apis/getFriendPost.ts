import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, getDummyFriendPosts} from './dummyData';

export const getFriendPost = async (id: number) => {
  try {
    const response = await axiosInstance1.get(API.GET_FRIEND_POSTS(id));
    const data = response.data;
    if (USE_DUMMY_DATA && (!data?.results || data.results.length === 0)) {
      return getDummyFriendPosts(id);
    }
    return data;
  } catch {
    if (USE_DUMMY_DATA) return getDummyFriendPosts(id);
    throw new Error('getFriendPost failed');
  }
};
