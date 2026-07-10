import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, DUMMY_CHAT_MESSAGES} from './dummyData';

export const getOneChatRoom = async (
  roomId: number,
  messageId: number | string,
  size: number,
) => {
  try {
    const response = await axiosInstance1.get(
      API.GET_CHAT_MESSAGES(roomId, messageId),
      {
        params: {size},
      },
    );
    const data = response.data.data;
    if (USE_DUMMY_DATA && (!data || data.length === 0)) {
      return DUMMY_CHAT_MESSAGES;
    }
    return data;
  } catch {
    if (USE_DUMMY_DATA) return DUMMY_CHAT_MESSAGES;
    throw new Error('getOneChatRoom failed');
  }
};
