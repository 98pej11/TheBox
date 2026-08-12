import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {WishlistItem} from './getWishlist';

export const postWishlistComplete = async (
  itemId: number,
  postId: number,
): Promise<WishlistItem> => {
  const response = await axiosInstance1.post(API.COMPLETE_WISHLIST(itemId), {
    data: {postId},
  });
  return response.data.data;
};
