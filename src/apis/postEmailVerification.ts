import axiosInstance1 from './axiosInstance1';

export const postEmailVerification = async (
  email: string,
  verificationCode: string,
) => {
  const response = await axiosInstance1.post(`/users/verifications/email/verify`, {
    email,
    verificationCode,
  });
  return response.data;
};
