import axiosInstance1 from './axiosInstance1';

export interface CalendarPost {
  id: number;
  user_id: number;
  content_url: string;
  created_at: string;
}

export interface CalendarDayResponse {
  data: {
    date: string;
    count: number;
    posts: CalendarPost[];
  };
}

export const getCalendarDay = async (
  date: string,
): Promise<CalendarDayResponse> => {
  const response = await axiosInstance1.get('/calendar/day', {
    params: {date},
  });
  return response.data;
};
