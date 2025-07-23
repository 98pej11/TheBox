import axiosInstance1 from './axiosInstance1';

export const patchPostRestore = async (postId: number) => {
  const response = await axiosInstance1.patch(`/posts/${postId}/restore`);
  return response.data;
};
