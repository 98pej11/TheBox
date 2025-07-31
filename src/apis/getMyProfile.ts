import axiosInstance2 from './axiosInstance2';

export const getMyProfile = async () => {
  const response = await axiosInstance2.get(`/my-page`);
  console.log(response);
  return response.data.data;
};
