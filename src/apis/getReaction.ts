import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const getReaction = async (postId: number) => {
    const response = await axiosInstance1.get(API.GET_REACTIONS(postId));
    return response.data.data;
};
