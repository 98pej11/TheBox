import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const createChatRoom = async (friendId: number) => {
  const response = await axiosInstance1.post(API.CREATE_CHAT_ROOM, {
    friendId: friendId,
  });
  return response.data.data;
};
