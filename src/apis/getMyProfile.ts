import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, DUMMY_MY_PROFILE} from './dummyData';

export const getMyProfile = async () => {
  try {
    const response = await axiosInstance1.get(API.GET_ME);
    const data = response.data.data;
    if (USE_DUMMY_DATA && !data) return DUMMY_MY_PROFILE;
    return data;
  } catch {
    if (USE_DUMMY_DATA) return DUMMY_MY_PROFILE;
    throw new Error('getMyProfile failed');
  }
};
