import axiosInstance1 from './axiosInstance1';

export const enterChatRoom = async (roomId: number) => {
  const response = await axiosInstance1.post(`/chat/rooms/${roomId}/enter`);
  return response.data.data;
};
