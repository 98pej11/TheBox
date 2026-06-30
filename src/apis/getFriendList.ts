import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, DUMMY_FRIEND_LIST} from './dummyData';

export const getFriendList = async () => {
  try {
    const response = await axiosInstance1.get(API.GET_FRIENDS);
    const data = response.data.data;
    if (USE_DUMMY_DATA && (!data || !data.friendList || data.friendList.length === 0)) {
      return DUMMY_FRIEND_LIST;
    }
    return data;
  } catch {
    if (USE_DUMMY_DATA) return DUMMY_FRIEND_LIST;
    throw new Error('getFriendList failed');
  }
};
