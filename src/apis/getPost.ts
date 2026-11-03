import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

// tab: 'my_post' → 본인 게시글, 그 외 값 → 본인이 태그된 게시글
export const getPost = async (tab: string, cursor?: string | null) => {
  const response = await axiosInstance1.get(API.GET_MY_POSTS(tab), {
    params: cursor ? {cursor} : undefined,
  });
  return response.data.data;
};
