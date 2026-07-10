import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

interface PostData {
  content: {
    contentType: string; // MIME 타입: image/jpeg, image/heic, video/mp4, video/quicktime 등
    contentUrl: string; // POST /posts/presigned-url이 발급한 mediaKey 그대로 (CDN URL 아님)
  };
  shotAt: string; // ISO8601 촬영 시각 — 서버가 현재 시각 기준 10분 이내만 허용
  mediaDuration?: number | null; // 영상 길이(초), 최대 5.0 — 이미지는 null
  frameCount?: number; // 업로드 프레임 수 1~3, 기본 1
  location?: {
    locationName: string;
    latitude: number;
    longitude: number;
  };
  text?: string;
  tagIds?: number[];
  categories?: string[];
}

export const postUpload = async (request: PostData) => {
  const response = await axiosInstance1.post(API.CREATE_POST, {
    data: request,
  });

  return response.data;
};
