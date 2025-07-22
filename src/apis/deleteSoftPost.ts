import axiosInstance1 from './axiosInstance1';

export const deleteSoftPost = async (postId: number) => {
  const response = await axiosInstance1.delete(`/posts/${postId}/soft-delete`);
  return response.data;
};
