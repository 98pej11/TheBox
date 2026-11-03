import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export interface WishlistItem {
  id: number;
  text: string;
  link: string | null;
  locationName: string | null;
  latitude: number | null;
  longitude: number | null;
  completedPostId: number | null;
  completedAt: string | null;
  createdAt: string;
}

export const getWishlist = async (): Promise<WishlistItem[]> => {
  const response = await axiosInstance1.get(API.GET_WISHLIST);
  return response.data.data.items;
};
