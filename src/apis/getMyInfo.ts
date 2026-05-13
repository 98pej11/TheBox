import axiosInstance1 from './axiosInstance1';

export const getMyInfo = async () => {
  const response = await axiosInstance1.get(`/users/me`);
  const data = response.data.data;
  return {
    id: data.userId,
    imageUrl: data.profileImageUrl,
    firstName: data.firstName,
    lastName: data.lastName,
  };
};
