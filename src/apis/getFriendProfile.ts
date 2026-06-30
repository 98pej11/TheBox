import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, getDummyFriendProfile} from './dummyData';

export const getFriendProfile = async (id: number) => {
  try {
    const response = await axiosInstance1.get(API.GET_FRIEND_PROFILE(id));
    const data = response.data.data;
    if (USE_DUMMY_DATA && !data) return getDummyFriendProfile(id);
    return data;
  } catch {
    if (USE_DUMMY_DATA) return getDummyFriendProfile(id);
    throw new Error('getFriendProfile failed');
  }
};
