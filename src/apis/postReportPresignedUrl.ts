import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {PostPresignedUrlResponse} from './postMediaPresignedUrl';
import {FeedbackFileExtension} from './postFeedbackPresignedUrl';

// 신고 증거 이미지용 presigned POST 정보를 받아온다.
// feedback/presigned-url과 같은 구조이고 mediaKey 프리픽스만 reports/ 다.
export const postReportPresignedUrl = async (
  fileExtension: FeedbackFileExtension,
): Promise<PostPresignedUrlResponse> => {
  const response = await axiosInstance1.post(API.REPORT_PRESIGNED_URL, {
    mediaType: 'image',
    fileExtension,
  });
  return response.data.data;
};
