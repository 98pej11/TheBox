import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export interface InvitePreview {
  firstName?: string;
  lastName?: string;
  imageUrl?: string | null;
  isFriend?: boolean;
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
  const data = response.data?.data ?? {};
  if (__DEV__) console.log('[invite preview]', JSON.stringify(data));
  // shortcut: 성공 응답 모양을 아직 못 봐서 흔한 이름들을 받아 준다. 실제 응답을 보면 한 가지로 줄일 것
  const user = data.inviter ?? data.user ?? data.friend ?? data;
  return {
    firstName: user.firstName,
    lastName: user.lastName,
    imageUrl: user.imageUrl ?? user.profileImageUrl ?? null,
    isFriend: data.isFriend ?? data.alreadyFriends ?? user.isFriend,
  };
};
