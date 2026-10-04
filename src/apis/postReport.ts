import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export type ReportTargetType = 'POST' | 'CHAT_MESSAGE' | 'USER';
export type ReportReason =
  | 'SPAM'
  | 'HARASSMENT'
  | 'INAPPROPRIATE_CONTENT'
  | 'OTHER';

export interface ReportRequest {
  targetType: ReportTargetType;
  targetId: number;
  reason: ReportReason;
  // 500자 이하
  detail?: string;
  imageKey?: string;
}

/**
 * 신고 접수 API
 * - POST /reports/create
 * - 404: 대상이 없거나 볼 수 없는 대상 (존재 여부를 알려주지 않으려고 403 없이 404로 통일)
 * - 400: 필드 누락/허용값 밖, 글자수 초과, imageKey가 유효하지 않거나 이미 사용됨
 * - Authorization 헤더 필수
 */
export const postReport = async (request: ReportRequest) => {
  const response = await axiosInstance1.post(API.REPORT_CREATE, request);
  return response.data;
};
