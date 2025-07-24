import axiosInstance1 from './axiosInstance1';

export const getReaction = async (postId: number) => {
    const response = await axiosInstance1.get(`posts/${postId}/reacts`);
    return response.data.data;
};
