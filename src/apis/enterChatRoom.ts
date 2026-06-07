import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const enterChatRoom = async (roomId: number) => {
  const response = await axiosInstance1.post(API.ENTER_CHAT_ROOM(roomId));
  return response.data.data;
};
