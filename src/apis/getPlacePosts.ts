import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export interface PlacePost {
  id: number;
  userId: number;
  contentUrl: string;
  text?: string;
  tagIds: number[];
  createdAt: string;
}

export const getPlacePosts = async (
  userId: number,
  locationName: string,
): Promise<PlacePost[]> => {
  const response = await axiosInstance1.get(API.GET_PLACE_POSTS, {
    params: {userId, locationName},
  });
  return response.data.data.posts;
};
