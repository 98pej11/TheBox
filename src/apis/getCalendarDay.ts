import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, getDummyCalendarDay} from './dummyData';

export interface CalendarPost {
  id: number;
  userId: number;
  contentUrl: string;
  createdAt: string;
}

export interface CalendarDayResponse {
  data: {
    date: string;
    count: number;
    posts: CalendarPost[];
  };
}

// date: "YYYY-MM-DD" 형식
export const getCalendarDay = async (date: string): Promise<CalendarDayResponse> => {
  try {
    const [year, month, day] = date.split('-').map(Number);
    const response = await axiosInstance1.get(API.GET_CALENDAR_DAY, {
      params: {year, month, day},
    });
    const data = response.data;
    if (USE_DUMMY_DATA && (!data?.data?.posts || data.data.posts.length === 0)) {
      return getDummyCalendarDay(date);
    }
    return data;
  } catch {
    if (USE_DUMMY_DATA) return getDummyCalendarDay(date);
    throw new Error('getCalendarDay failed');
  }
};
