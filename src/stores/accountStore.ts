import {action, runInAction, makeAutoObservable} from 'mobx';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {postLogin} from '../apis/postLogin';
import {postSignUp} from '../apis/postSignUp';
import {UserInfo, UserProfile} from '../types/accountTypes';
import {postEmailCode} from '../apis/postEmailCode';
import {getMyProfile} from '../apis/getMyProfile';
import {getMyInfo} from '../apis/getMyInfo';
import {friendsStore} from './friendsStore';
import {Friend} from '../types/friendTypes';
import {chatStore} from '@/stores/chatStore';
import {postDeviceToken} from '../apis/postDeviceToken';
import {deleteDeviceToken} from '../apis/deleteDeviceToken';

class AccountStore {
  loginId: string = '';
  password: string = '';
  userId: number | null = null;
  userInfo: UserInfo = {
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    birthday: '',
  };
  digitCode: string = '';
  accessToken: string = '';
  refreshToken: string = '';
  userProfile: UserProfile = {
    profileMessage: '',
    profileImageUrl: '',
    profileLink: '',
  };
  myInfo: Friend = {
    id: 0,
    imageUrl: '',
    firstName: '',
    lastName: '',
  };
  isInitialized: boolean = false;

  constructor() {
    makeAutoObservable(this, {setLogin: action});
    this.loadFromStorage();
  }

  async loadFromStorage() {
    try {
      const [storedToken, storedUserId, storedRefreshToken] = await Promise.all(
        [
          AsyncStorage.getItem('accessToken'),
          AsyncStorage.getItem('userId'),
          AsyncStorage.getItem('refreshToken'),
        ],
      );

      if (storedToken && storedUserId) {
        runInAction(() => {
          this.accessToken = storedToken;
          this.refreshToken = storedRefreshToken || '';
          this.userId = Number(storedUserId);
        });

        await this.autoLogin();
      }
    } catch (error) {
      console.error('❌ 로그인 정보 불러오기 실패:', error);
      await this.clearStorageOnly();
    } finally {
      runInAction(() => {
        this.isInitialized = true;
      });
    }
  }

  async registerDeviceToken() {
    try {
      // TODO: Firebase 설정 완료 후 아래 주석 해제하고 임시 토큰 제거
      // const authStatus = await messaging().requestPermission();
      // const enabled =
      //   authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      //   authStatus === messaging.AuthorizationStatus.PROVISIONAL;
      // if (!enabled) return;
      // const token = await messaging().getToken();
      const token = 'test-device-token-12345';
      await postDeviceToken(token);
      await AsyncStorage.setItem('fcmToken', token);
      console.log('✅ 디바이스 토큰 등록 완료:', token);
    } catch (error) {
      console.log('⚠️ 디바이스 토큰 등록 실패 (무시):', error);
    }
  }

  async unregisterDeviceToken() {
    try {
      const token = await AsyncStorage.getItem('fcmToken');
      if (token) {
        await deleteDeviceToken(token);
        await AsyncStorage.removeItem('fcmToken');
        console.log('✅ FCM 토큰 해제 완료');
      }
    } catch (error) {
      console.log('⚠️ FCM 토큰 해제 실패 (무시):', error);
    }
  }

  async setLogin(): Promise<boolean> {
    try {
      const res = await postLogin(this.loginId, this.password);

      if (!res || !res.accessToken) {
        throw new Error('로그인 응답이 올바르지 않습니다.');
      }

      runInAction(() => {
        this.accessToken = res.accessToken;
        this.refreshToken = res.refreshToken || '';
      });

      await AsyncStorage.setItem('accessToken', res.accessToken);
      if (res.refreshToken) {
        await AsyncStorage.setItem('refreshToken', res.refreshToken);
      }

      await Promise.all([this.fetchMyInfo(), friendsStore.fetchFriendList()]);

      if (this.myInfo?.id) {
        runInAction(() => {
          this.userId = this.myInfo.id;
        });

        await AsyncStorage.setItem('userId', this.myInfo.id.toString());

        const {
          postNotificationStore,
        } = require('@/stores/postNotificationStore');

        try {
          await postNotificationStore.fetchNotifications();
        } catch (error) {
          console.error('⚠️ 알림 로드 실패 (무시):', error);
        }

        await this.registerDeviceToken();

        return true;
      }

      throw new Error('사용자 정보를 불러올 수 없습니다.');
    } catch (error) {
      console.error('❌ 로그인 실패:', error);
      throw error;
    }
  }

  async autoLogin() {
    try {
      await Promise.all([this.fetchMyInfo(), friendsStore.fetchFriendList()]);

      if (this.myInfo?.id && this.accessToken) {
        runInAction(() => {
          this.userId = this.myInfo.id;
        });

        const {
          postNotificationStore,
        } = require('@/stores/postNotificationStore');

        try {
          await postNotificationStore.fetchNotifications();
        } catch (error) {
          console.error('⚠️ 알림 로드 실패 (무시):', error);
        }

        // SSE는 알림 로드 실패와 관계없이 연결 시도
        postNotificationStore.connectSSE();

        await this.registerDeviceToken();

        return true;
      } else {
        await this.clearStorageOnly();
        return false;
      }
    } catch (error) {
      console.error('❌ 자동 로그인 실패:', error);
      await this.clearStorageOnly();
      return false;
    }
  }

  async clearStorageOnly() {
    try {
      await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'userId']);

      runInAction(() => {
        this.accessToken = '';
        this.refreshToken = '';
        this.userId = null;
      });
    } catch (error) {
      console.error('❌ 저장소 정리 실패:', error);
    }
  }

  async logout() {
    try {
      await this.unregisterDeviceToken();

      const {websocketStore} = require('@/stores/websocketStore');
      chatStore.unsubscribeFromMessages();
      websocketStore.disconnect();

      await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'userId']);

      runInAction(() => {
        this.accessToken = '';
        this.refreshToken = '';
        this.userId = null;
        this.loginId = '';
        this.password = '';
        this.userInfo = {
          firstName: '',
          lastName: '',
          email: '',
          phoneNumber: '',
          birthday: '',
        };
        this.userProfile = {
          profileMessage: '',
          profileImageUrl: '',
          profileLink: '',
        };
        this.myInfo = {
          id: 0,
          imageUrl: '',
          firstName: '',
          lastName: '',
        };
      });
    } catch (error) {
      console.error('❌ 로그아웃 실패:', error);
    }
  }

  get isLoggedIn() {
    return !!this.accessToken && !!this.userId;
  }

  setLoginId(id: string) {
    this.loginId = id;
    this.userInfo.email = id;
  }

  setDigitCode(code: string) {
    this.digitCode = code;
  }

  setPassword(value: string) {
    this.password = value;
  }

  async sendEmailCode() {
    try {
      const res = await postEmailCode(this.userInfo.email);
      runInAction(() => {
        this.digitCode = res.data;
      });
    } catch (error) {
      console.error('❌ 이메일 코드 전송 실패:', error);
    }
  }

  async fetchMyInfo() {
    try {
      const response: Friend = await getMyInfo();
      runInAction(() => {
        this.myInfo = response;
      });
    } catch (error: any) {
      console.warn('⚠️ [fetchMyInfo] 실패:', error?.response?.status, error?.message);
    }
  }

  async setSignUp() {
    try {
      await postSignUp(this.loginId, this.password, this.userInfo);
    } catch (error) {
      console.error('❌ 회원가입 실패:', error);
    }
  }

  async fetchMyProfile() {
    try {
      const data = await getMyProfile();
      runInAction(() => {
        this.userId = data.userId || null;
        this.loginId = data.loginId || '';
        this.userInfo = {
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          email: data.loginId || '',
          phoneNumber: data.phoneNumber || '',
          birthday: data.birthDay || '',
        };
        this.userProfile = {
          profileImageUrl: data.profileImageUrl || '',
          profileMessage: data.profileMessage || '',
          profileLink: data.profileLink || '',
        };
      });
    } catch (error) {
      console.error('❌ 프로필 불러오기 실패:', error);
    }
  }

  updateProfile(
    profileImageUrl: string,
    profileMessage: string,
    profileLink: string,
  ) {
    this.userProfile.profileImageUrl = profileImageUrl;
    this.userProfile.profileMessage = profileMessage;
    this.userProfile.profileLink = profileLink;
  }
}

export const accountStore = new AccountStore();
