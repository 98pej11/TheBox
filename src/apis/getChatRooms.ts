// getChatRooms.ts
import {ChatRoomResponse} from '@/types/chat';
import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const getChatRooms = async (): Promise<ChatRoomResponse[]> => {
  const response = await axiosInstance1.get(API.GET_CHAT_ROOMS);
  return response.data.data; // 변환 없이 그대로 반환
};
