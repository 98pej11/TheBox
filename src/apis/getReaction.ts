import axiosInstance1 from './axiosInstance1';

export const getReaction = async (postId: number) => {
  try {
    const response = await axiosInstance1.get(`posts/${postId}/reacts`);
    return response.data.data;
  } catch (error) {
    console.error('Error fetching post detail:', error);
    throw error;
  }
};
