import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const getPostDetail = async (postId: number) => {
    const response = await axiosInstance1.get(API.GET_POST_DETAIL(postId));
    return response.data.data; // API 응답의 data 필드 반환
};
