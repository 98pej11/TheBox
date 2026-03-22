import axiosInstance1 from './axiosInstance1';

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
  const response = await axiosInstance1.get('/calendar/month', {
    params: {year, month},
  });
  return response.data;
};
