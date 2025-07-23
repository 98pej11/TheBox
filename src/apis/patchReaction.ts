import axiosInstance1 from './axiosInstance1';

export const patchReaction = async (postId: number, iconType: number) => {
  try {
    const response = await axiosInstance1.patch(`posts/${postId}/reacts`, {
      iconType: iconType,
    });
    return response.data.data;
  } catch (error) {
    console.error('Error fetching post detail:', error);
    throw error;
  }
};
