import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export interface ChatFilePresignedUrlResponse {
  uploadUrl: string;
  mediaKey: string;
  expiresIn: number;
}

export const postChatFilePresignedUrl = async (
  contentType: string,
): Promise<ChatFilePresignedUrlResponse> => {
  const response = await axiosInstance1.post(API.CHAT_FILE_PRESIGNED_URL, {
    contentType,
  });
  return response.data.data;
};
