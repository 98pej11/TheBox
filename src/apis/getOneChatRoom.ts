import axiosInstance2 from './axiosInstance2';

export const getOneChatRoom = async (
  roomId: number,
  messageId: number,
  size: number,
) => {
  const response = await axiosInstance2.get(
    `/chat-room/${roomId}/message/${messageId}`,
    {
      params: {size}, // ← 여기
    },
  );
  return response.data.data;
};
