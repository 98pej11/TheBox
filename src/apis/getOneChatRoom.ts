import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const getOneChatRoom = async (
  roomId: number,
  messageId: number,
  size: number,
) => {
  const response = await axiosInstance1.get(
    API.GET_CHAT_MESSAGES(roomId, messageId),
    {
      params: {size}, // ← 여기
    },
  );
  return response.data.data;
};
