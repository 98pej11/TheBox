import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const putFileUpload = async (
  fileName: string = '',
  fileSize: number = 0,
  fileType: string = '',
) => {
  const response = await axiosInstance1.post(API.POST_PRESIGNED_URL, {
    fileName,
    fileSize,
    fileType,
  });
  return response.data.data;
};
