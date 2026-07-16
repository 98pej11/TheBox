import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, DUMMY_POSTS} from './dummyData';

const dummyMyPosts = () => ({
  next: null,
  previous: null,
  results: DUMMY_POSTS.results.filter(p => p.userId === 1),
});

// tab: 'my_post' → 본인 게시글, 그 외 값 → 본인이 태그된 게시글
export const getPost = async (tab: string, cursor?: string | null) => {
  try {
    const response = await axiosInstance1.get(API.GET_MY_POSTS(tab), {
      params: cursor ? {cursor} : undefined,
    });
    const data = response.data.data;
    if (USE_DUMMY_DATA && !cursor && (!data?.results || data.results.length === 0)) {
      return dummyMyPosts();
    }
    return data;
  } catch {
    if (USE_DUMMY_DATA && !cursor) return dummyMyPosts();
    throw new Error('getPost failed');
  }
};
