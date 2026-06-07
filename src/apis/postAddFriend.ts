import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

interface AddFriendResponse {
  data: {
    friend: {
      id: number;
      status: string;
    };
  };
}

export const postAddFriend = async (inviteToken: string): Promise<AddFriendResponse> => {
  const response = await axiosInstance1.post(API.ADD_FRIEND(inviteToken));
  return response.data;
};
