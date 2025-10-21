import axiosInstance2 from './axiosInstance2';

export const createChatRoom = async (friendId: number) => {
  const response = await axiosInstance2.post(`/chat-room`, {
    friendId: friendId,
  });
  return response.data.data;
};
