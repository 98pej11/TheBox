import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const patchPostRestore = async (postIds: number[]) => {
  const response = await axiosInstance1.patch(API.RESTORE_POST, {
    post_ids: postIds,
  });
  return response.data;
};
