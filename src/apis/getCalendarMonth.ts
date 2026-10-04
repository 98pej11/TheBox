import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export interface CalendarDay {
  date: string; // 'YYYY-MM-DD'
  count: number;
}

export interface CalendarMonthResponse {
  data: {
    year: number;
    month: number;
    days: CalendarDay[];
  };
}

export const getCalendarMonth = async (
  year: number,
  month: number,
): Promise<CalendarMonthResponse> => {
  const response = await axiosInstance1.get(API.GET_CALENDAR_MONTH, {
    params: {year, month},
  });
  return response.data;
};
