import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, getDummyPlaceVisitors} from './dummyData';

export interface PlaceVisitor {
  userId: number;
  displayName: string;
  profileImageUrl: string;
  postId: number;
  latestContentUrl: string;
  tasteScore?: number;
}

export const getPlaceVisitors = async (
  placeId: string,
): Promise<PlaceVisitor[]> => {
  try {
    const response = await axiosInstance1.get(API.GET_PLACE_VISITORS, {
      params: {placeId},
    });
    const visitors = response.data.data.visitors;
    if (USE_DUMMY_DATA && (!visitors || visitors.length === 0)) {
      return getDummyPlaceVisitors(placeId);
    }
    return visitors;
  } catch {
    if (USE_DUMMY_DATA) return getDummyPlaceVisitors(placeId);
    throw new Error('getPlaceVisitors failed');
  }
};
