import axiosInstance1 from './axiosInstance1';

export const leaveChatRoom = async (roomId: number) => {
  const response = await axiosInstance1.delete(`/chat/rooms/${roomId}/leave`);
  return response.data.data;
};
