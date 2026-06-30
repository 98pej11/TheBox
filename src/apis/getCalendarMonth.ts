import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';
import {USE_DUMMY_DATA, getDummyCalendarMonth} from './dummyData';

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
  try {
    const response = await axiosInstance1.get(API.GET_CALENDAR_MONTH, {
      params: {year, month},
    });
    const data = response.data;
    if (USE_DUMMY_DATA && (!data?.data?.days || data.data.days.length === 0)) {
      return getDummyCalendarMonth(year, month);
    }
    return data;
  } catch {
    if (USE_DUMMY_DATA) return getDummyCalendarMonth(year, month);
    throw new Error('getCalendarMonth failed');
  }
};
