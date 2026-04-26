import axiosInstance1 from './axiosInstance1';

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
  const response = await axiosInstance1.get('/calendar/day', {
    params: {year, month, day},
  });
  return response.data;
};
