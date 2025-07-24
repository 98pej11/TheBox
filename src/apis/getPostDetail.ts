import axiosInstance1 from './axiosInstance1';

export const getPostDetail = async (postId: number) => {
    const response = await axiosInstance1.get(`/posts/${postId}`);
    return response.data.data; // API 응답의 data 필드 반환
};
