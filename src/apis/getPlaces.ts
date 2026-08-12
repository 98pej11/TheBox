import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, DUMMY_PLACE_PINS} from './dummyData';

export interface PlacePin {
  userId: number;
  firstName: string;
  lastName: string;
  profileImageUrl: string;
  placeId: string;
  locationName: string;
  latitude: number;
  longitude: number;
  visitCount: number;
  latestContentUrl: string;
  lastPostedAt: string;
}

export const getPlaces = async (): Promise<PlacePin[]> => {
  try {
    const response = await axiosInstance1.get(API.GET_PLACES);
    const pins = response.data.data.pins;
    if (USE_DUMMY_DATA && (!pins || pins.length === 0)) {
      return DUMMY_PLACE_PINS;
    }
    return pins;
  } catch {
    if (USE_DUMMY_DATA) return DUMMY_PLACE_PINS;
    throw new Error('getPlaces failed');
  }
};
