import axiosInstance1 from './axiosInstance1';

export const getPostDeleted = async () => {
  const response = await axiosInstance1.get(`/posts/deleted`);
  console.log(response.data);
  return response.data.data;
};
