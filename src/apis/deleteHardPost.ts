import axiosInstance1 from './axiosInstance1';

export const deleteHardPost = async (postId: number) => {
  const response = await axiosInstance1.delete(`/posts/${postId}/hard-delete`);
  return response.data;
};
