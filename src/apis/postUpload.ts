import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

interface PostData {
  content: {
    contentType: string; // 필수: 'IMAGE' 또는 'VIDEO' 등
    contentUrl: string; // 필수: S3 URL
  };
  location?: {
    // 옵션
    locationName: string;
    latitude: number;
    longitude: number;
  };
  text?: string; // 옵션
  tagIds?: number[]; // 옵션
  categories?: string[]; // 옵션
}

export const postUpload = async (request: PostData) => {
  const response = await axiosInstance1.post(API.CREATE_POST, {
    data: request,
  });

  console.log('이게 올리는놈이야!!', request);
  return response.data;
};
