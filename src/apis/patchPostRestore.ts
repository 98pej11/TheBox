import axiosInstance1 from './axiosInstance1';

export const patchPostRestore = async (postIds: number[]) => {
  console.log('postIds', postIds);
  const response = await axiosInstance1.patch('/posts/restore', {
    post_ids: postIds,
  });
  return response.data;
};
