import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export interface ProfileImagePresignedUrlResponse {
  uploadUrl: string;
  imageUrl: string;
  expiresIn: number;
}

export const postImgUpload = async (
  contentType: string,
): Promise<ProfileImagePresignedUrlResponse> => {
  const response = await axiosInstance1.post(API.PROFILE_IMAGE_PRESIGNED_URL, {
    contentType,
  });
  return response.data.data;
};
