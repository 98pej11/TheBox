import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, DUMMY_WISHLIST} from './dummyData';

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
  try {
    const response = await axiosInstance1.get(API.GET_WISHLIST);
    const items = response.data.data.items;
    if (USE_DUMMY_DATA && (!items || items.length === 0)) {
      return DUMMY_WISHLIST;
    }
    return items;
  } catch {
    if (USE_DUMMY_DATA) return DUMMY_WISHLIST;
    throw new Error('getWishlist failed');
  }
};
