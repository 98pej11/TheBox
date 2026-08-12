import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const deleteWishlist = async (itemId: number) => {
  const response = await axiosInstance1.delete(API.DELETE_WISHLIST(itemId));
  return response.data;
};
