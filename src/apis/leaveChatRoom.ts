import axiosInstance2 from './axiosInstance2';

export const leaveChatRoom = async (roomId: number) => {
  const response = await axiosInstance2.delete(`/chat-room/${roomId}/leave`);
  return response.data.data;
};
