import axiosInstance1 from './axiosInstance1';

export const deleteDeviceToken = async (token: string) => {
  const response = await axiosInstance1.delete('/notifications/device-token', {
    data: {token},
  });
  return response.data;
};
