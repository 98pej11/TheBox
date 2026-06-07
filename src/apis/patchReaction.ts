import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const patchReaction = async (postId: number, iconType: number) => {
  const response = await axiosInstance1.patch(API.PATCH_REACTION(postId), {
    iconType: iconType,
  });
  return response.data.data;
};
