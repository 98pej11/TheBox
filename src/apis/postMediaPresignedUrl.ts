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

// 파일을 올리는 게 아니라, 게시글 미디어용 presigned POST 정보를 서버에서 받아온다.
// (서버 스펙상 요청 자체는 POST /posts/presigned-url — 형제 함수 postChatFilePresignedUrl과 동일)
export const postMediaPresignedUrl = async (
  mediaType: PostMediaType,
  fileExtension: PostFileExtension,
): Promise<PostPresignedUrlResponse> => {
  const response = await axiosInstance1.post(API.POST_PRESIGNED_URL, {
    mediaType,
    fileExtension,
  });
  return response.data.data;
};
