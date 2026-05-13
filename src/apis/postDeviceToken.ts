import axiosInstance1 from './axiosInstance1';

export const postDeviceToken = async (token: string) => {
  const response = await axiosInstance1.post('/notifications/device-token', {
    token,
    platform: 'IOS',
  });
  return response.data;
};
