import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const getMyInfo = async () => {
  const response = await axiosInstance1.get(API.GET_ME);
  const data = response.data.data;
  return {
    id: data.userId,
    imageUrl: data.profileImageUrl,
    firstName: data.firstName,
    lastName: data.lastName,
  };
};
