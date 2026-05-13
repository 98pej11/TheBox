import axiosInstance1 from './axiosInstance1';

export const putMyProfile = async (
  profileImageUrl: string,
  profileMessage: string,
  profileLink: string,
) => {
  const response = await axiosInstance1.patch(`/users/me`, {
    profileImageUrl,
    profileMessage,
    profileLink,
  });
  return response.data;
};
