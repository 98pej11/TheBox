import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const putMyProfile = async (
  profileImageUrl: string,
  profileMessage: string,
  profileLink: string,
) => {
  const response = await axiosInstance1.patch(API.UPDATE_ME, {
    profileImageUrl,
    profileMessage,
    profileLink,
  });
  return response.data;
};
