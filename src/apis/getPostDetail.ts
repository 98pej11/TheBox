import axiosInstance1 from './axiosInstance1';

export const getPostDetail = async (postId: number) => {
  try {
    const response = await axiosInstance1.get(`/posts/${postId}`);
    return response.data.data; // API 응답의 data 필드 반환
  } catch (error) {
    console.error('Error fetching post detail:', error);
    throw error; // 에러를 다시 throw하여 호출하는 곳에서 처리할 수 있도록
  }
};
