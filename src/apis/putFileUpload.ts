import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export type PostMediaType = 'image' | 'video';
export type PostFileExtension = 'jpg' | 'heic' | 'mp4' | 'mov';

export interface PostPresignedUrlResponse {
  uploadUrl: string;
  fields: Record<string, string>;
  mediaKey: string;
  expiresIn: number;
}

export const putFileUpload = async (
  mediaType: PostMediaType,
  fileExtension: PostFileExtension,
): Promise<PostPresignedUrlResponse> => {
  const response = await axiosInstance1.post(API.POST_PRESIGNED_URL, {
    mediaType,
    fileExtension,
  });
  return response.data.data;
};
