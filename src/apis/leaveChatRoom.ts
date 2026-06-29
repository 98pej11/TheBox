import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const leaveChatRoom = async (roomId: number) => {
  const response = await axiosInstance1.delete(API.LEAVE_CHAT_ROOM(roomId));
  return response.data.data;
};
