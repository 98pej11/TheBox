import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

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
  const [year, month, day] = date.split('-').map(Number);
  const response = await axiosInstance1.get(API.GET_CALENDAR_DAY, {
    params: {year, month, day},
  });
  return response.data;
};
