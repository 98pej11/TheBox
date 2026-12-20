import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export interface InvitePreview {
  firstName?: string;
  lastName?: string;
  imageUrl?: string; // 사진이 없으면 빈 문자열
}

/**
 * 초대 토큰으로 초대한 사람을 미리 본다. 친구 추가는 하지 않는다.
 * - GET /friends/invite/preview?invite_token=
 * - 400: 'Cannot add yourself as a friend'(내 링크), 'Invalid invite token'(없거나 만료, 토큰은 3분 유효)
 */
export const getInvitePreview = async (inviteToken: string): Promise<InvitePreview> => {
  const response = await axiosInstance1.get(API.GET_INVITE_PREVIEW, {
    params: {invite_token: inviteToken},
  });
  // 응답: {"data": {"inviter": {id, firstName, lastName, imageUrl}}}
  return response.data?.data?.inviter ?? {};
};
