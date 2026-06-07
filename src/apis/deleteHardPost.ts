import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const deleteHardPost = async (postIds: number[]) => {
  const response = await axiosInstance1.delete(API.HARD_DELETE_POST, {
    data: {
      post_ids: postIds,
    },
  });
  return response.data;
};
