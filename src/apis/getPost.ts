import {accountStore} from '../stores/accountStore';
import axiosInstance1 from './axiosInstance1';
import {API} from './apiEndpoints';

export const getPost = async (tab: string) => {
  console.log('🔍 getPost 호출:', {
    tab,
    hasToken: !!accountStore.accessToken,
    tokenLength: accountStore.accessToken?.length,
    userId: accountStore.userId,
  });

  try {
    const response = await axiosInstance1.get(API.GET_MY_POSTS(tab));
    console.log('✅ getPost 성공:', response.data);
    return response.data.data;
  } catch (error: any) {
    console.error('❌ getPost 실패 - status:', error.response?.status);
    console.error('❌ getPost 실패 - statusText:', error.response?.statusText);
    console.error(
      '❌ getPost 실패 - data:',
      JSON.stringify(error.response?.data, null, 2),
    );
    console.error('❌ getPost 실패 - url:', error.config?.url);
    console.error('❌ getPost 실패 - method:', error.config?.method);
    console.error(
      '❌ getPost 실패 - Authorization 헤더:',
      error.config?.headers?.Authorization,
    );
    throw error;
  }
};
