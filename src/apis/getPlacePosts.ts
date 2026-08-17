import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, getDummyPlacePosts} from './dummyData';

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
  try {
    const response = await axiosInstance1.get(API.GET_PLACE_POSTS, {
      params: {userId, locationName},
    });
    const posts = response.data.data.posts;
    if (USE_DUMMY_DATA && (!posts || posts.length === 0)) {
      return getDummyPlacePosts(userId, locationName);
    }
    return posts;
  } catch {
    if (USE_DUMMY_DATA) return getDummyPlacePosts(userId, locationName);
    throw new Error('getPlacePosts failed');
  }
};
