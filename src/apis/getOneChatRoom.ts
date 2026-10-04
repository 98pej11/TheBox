import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const getOneChatRoom = async (
  roomId: number,
  messageId: number | string,
  size: number,
) => {
  const response = await axiosInstance1.get(
    API.GET_CHAT_MESSAGES(roomId, messageId),
    {
      params: {size},
    },
  );
  return response.data.data;
};
