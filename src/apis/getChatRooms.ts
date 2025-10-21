// getChatRooms.ts
import {ChatRoomResponse} from '@/types/chat';
import axiosInstance2 from './axiosInstance2';

export const getChatRooms = async (): Promise<ChatRoomResponse[]> => {
  const response = await axiosInstance2.get(`/chat-room`);
  return response.data.data; // 변환 없이 그대로 반환
};
