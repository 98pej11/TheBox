import axiosInstance1 from './axiosInstance1';

export const getRestore = async (postId: number) => {
  const response = await axiosInstance1.delete(`/posts/${postId}/restore`);
  return response.data;
};
