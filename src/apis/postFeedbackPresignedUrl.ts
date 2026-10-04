import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {PostPresignedUrlResponse} from './postMediaPresignedUrl';

export type FeedbackFileExtension = 'jpg' | 'png' | 'heic';

// 피드백/문의 첨부 이미지용 presigned POST 정보를 받아온다 (유효 300초).
// 게시글 미디어와 같은 방식: fields를 그대로 담아 multipart/form-data로 uploadUrl에 올린 뒤,
// 받은 mediaKey를 POST /feedback/create의 imageKey로 넘긴다.
export const postFeedbackPresignedUrl = async (
  fileExtension: FeedbackFileExtension,
): Promise<PostPresignedUrlResponse> => {
  const response = await axiosInstance1.post(API.FEEDBACK_PRESIGNED_URL, {
    mediaType: 'image',
    fileExtension,
  });
  return response.data.data;
};
