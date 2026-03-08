import axiosInstance1 from './axiosInstance1';

interface AddFriendResponse {
  data: {
    friend: {
      id: number;
      status: string;
    };
  };
}

export const postAddFriend = async (inviteToken: string): Promise<AddFriendResponse> => {
  const response = await axiosInstance1.post(`/friends/add?invite_token=${inviteToken}`);
  return response.data;
};
