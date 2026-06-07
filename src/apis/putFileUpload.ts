import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const putFileUpload = async (
  fileName: string = '', // 기본값을 빈 문자열로 설정
  fileSize: number = 0, // 기본값을 0으로 설정
  fileType: string = '', // 기본값을 빈 문자열로 설정
) => {
  console.log(fileName, fileSize, fileType);

  const response = await axiosInstance1.post(API.POST_PRESIGNED_URL, {
    fileName,
    fileSize,
    fileType,
  });
  return response.data.data;
};
