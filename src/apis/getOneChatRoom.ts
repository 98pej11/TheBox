import axiosInstance1 from './axiosInstance1';

export const getOneChatRoom = async (
  roomId: number,
  messageId: number,
  size: number,
) => {
  const response = await axiosInstance1.get(
    `/chat/rooms/${roomId}/messages/${messageId}`,
    {
      params: {size}, // ← 여기
    },
  );
  return response.data.data;
};
