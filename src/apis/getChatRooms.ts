// getChatRooms.ts
import {ChatRoomResponse} from '@/types/chat';
import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, DUMMY_CHAT_ROOMS} from './dummyData';

export const getChatRooms = async (): Promise<ChatRoomResponse[]> => {
  try {
    const response = await axiosInstance1.get(API.GET_CHAT_ROOMS);
    const data = response.data.data;
    if (USE_DUMMY_DATA && (!data || data.length === 0)) {
      return DUMMY_CHAT_ROOMS;
    }
    return data;
  } catch {
    if (USE_DUMMY_DATA) return DUMMY_CHAT_ROOMS;
    throw new Error('getChatRooms failed');
  }
};
