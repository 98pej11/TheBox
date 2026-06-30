import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, DUMMY_MY_INFO} from './dummyData';

export const getMyInfo = async () => {
  try {
    const response = await axiosInstance1.get(API.GET_ME);
    const data = response.data.data;
    if (USE_DUMMY_DATA && !data) return DUMMY_MY_INFO;
    return {
      id: data.userId,
      imageUrl: data.profileImageUrl,
      firstName: data.firstName,
      lastName: data.lastName,
    };
  } catch {
    if (USE_DUMMY_DATA) return DUMMY_MY_INFO;
    throw new Error('getMyInfo failed');
  }
};
