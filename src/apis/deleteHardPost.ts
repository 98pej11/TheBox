import axiosInstance1 from './axiosInstance1';

export const deleteHardPost = async (postIds: number[]) => {
  const response = await axiosInstance1.delete(`/posts/hard-delete`, {
    data: {
      post_ids: postIds,
    },
  });
  return response.data;
};
