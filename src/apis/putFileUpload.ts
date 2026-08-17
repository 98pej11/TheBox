import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export type PostMediaType = 'image' | 'video';
export type PostFileExtension = 'jpg' | 'heic' | 'mp4' | 'mov';

// 게시글 미디어는 presigned PUT이 아니라 presigned POST다.
// uploadUrl은 버킷 루트이고, fields를 전부 담은 multipart/form-data로 POST해야 한다.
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
