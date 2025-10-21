import axiosInstance2 from './axiosInstance2';

export const enterChatRoom = async (roomId: number) => {
  const response = await axiosInstance2.post(`/chat-room/${roomId}/enter`);
  return response.data.data;
};
