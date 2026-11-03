import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export interface PlaceVisitor {
  userId: number;
  displayName: string;
  profileImageUrl: string;
  postId: number;
  latestContentUrl: string;
  tasteScore?: number;
}

export const getPlaceVisitors = async (placeId: string): Promise<PlaceVisitor[]> => {
  const response = await axiosInstance1.get(API.GET_PLACE_VISITORS, {
    params: {placeId},
  });
  return response.data.data.visitors;
};
