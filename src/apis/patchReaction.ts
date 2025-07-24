import axiosInstance1 from './axiosInstance1';

export const patchReaction = async (postId: number, iconType: number) => {
  const response = await axiosInstance1.patch(`posts/${postId}/reacts`, {
    iconType: iconType,
  });
  return response.data.data;
};
