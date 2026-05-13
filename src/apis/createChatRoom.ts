import axiosInstance1 from './axiosInstance1';

export const createChatRoom = async (friendId: number) => {
  const response = await axiosInstance1.post(`/chat/rooms/create`, {
    friendId: friendId,
  });
  return response.data.data;
};
