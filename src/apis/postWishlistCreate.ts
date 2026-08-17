import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {WishlistItem} from './getWishlist';

interface CreateWishlistRequest {
  text: string;
  link?: string;
  locationName?: string;
  latitude?: number;
  longitude?: number;
}

export const postWishlistCreate = async (
  request: CreateWishlistRequest,
): Promise<WishlistItem> => {
  const response = await axiosInstance1.post(API.CREATE_WISHLIST, {
    data: request,
  });
  return response.data.data;
};
