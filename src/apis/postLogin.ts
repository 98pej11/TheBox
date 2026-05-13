import axiosInstance1 from './axiosInstance1';

export const postLogin = async (loginId: string, password: string) => {
  const response = await axiosInstance1.post('/users/sign-in', {
    loginId,
    password,
  });
  return response.data.data;
};
