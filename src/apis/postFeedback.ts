import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export type FeedbackKind = 'FEEDBACK' | 'INQUIRY';
export type FeedbackCategory =
  | 'BUG'
  | 'SUGGESTION'
  | 'ACCOUNT'
  | 'USAGE'
  | 'OTHER';
export type FeedbackReplyChannel = 'EMAIL' | 'IN_APP' | 'BOTH';

export interface FeedbackRequest {
  kind: FeedbackKind;
  category: FeedbackCategory;
  // 1000자 이하
  content: string;
  imageKey?: string;
  // 답변 받는 방법 — INQUIRY일 때만 의미가 있다 (서버 기본값 BOTH)
  replyChannel?: FeedbackReplyChannel;
}

/**
 * 피드백/문의 접수 API
 * - POST /feedback/create
 * - 400: 필드 누락/허용값 밖, 글자수 초과, imageKey가 유효하지 않거나 이미 사용됨
 * - Authorization 헤더 필수
 */
export const postFeedback = async (request: FeedbackRequest) => {
  const response = await axiosInstance1.post(API.FEEDBACK_CREATE, request);
  return response.data;
};
