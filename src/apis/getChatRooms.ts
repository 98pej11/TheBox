// getChatRooms.ts
import {ChatRoomResponse} from '@/types/chat';
import axiosInstance1 from './axiosInstance1';

export const getChatRooms = async (): Promise<ChatRoomResponse[]> => {
  const response = await axiosInstance1.get(`/chat/rooms`);
  return response.data.data; // 변환 없이 그대로 반환
};
