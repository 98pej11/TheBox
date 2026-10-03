import {action, runInAction, makeAutoObservable} from 'mobx';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {postLogin, postSignUp, postEmailCode, getMyProfile, getMyInfo, postDeviceToken, deleteDeviceToken} from '@/apis';
import {SKIP_LOGIN} from '@/apis/dummyData';
import {UserInfo, UserProfile} from '../types/accountTypes';
import {friendsStore} from './friendsStore';
import {Friend} from '../types/friendTypes';
import {chatStore} from '@/stores/chatStore';

export class AccountStore {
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
      } else if (SKIP_LOGIN) {
        // 개발용 우회 — 계정 없이 UI만 확인할 때. 서버 호출은 401이 나고
        // USE_DUMMY_DATA 폴백으로 화면이 채워진다.
        this.enterDevSession();
      }
    } catch (error) {
      // error handled silently
      await this.clearStorageOnly();
    } finally {
      runInAction(() => {
        this.isInitialized = true;
      });
    }
  }

  // ⚠️ 개발 전용 — SKIP_LOGIN일 때만 호출된다.
  // AsyncStorage에는 쓰지 않으므로 SKIP_LOGIN을 false로 되돌리면 흔적 없이 사라진다.
  private enterDevSession() {
    runInAction(() => {
      this.accessToken = 'dev-skip-login';
      this.userId = 1;
      this.myInfo = {
        id: 1,
        imageUrl: '',
        firstName: '은정',
        lastName: '박',
      };
      this.userInfo = {
        firstName: '은정',
        lastName: '박',
        email: 'dev@local',
        phoneNumber: '',
        birthday: '',
      };
    });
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
    } catch (error) {
    }
  }

  async unregisterDeviceToken() {
    try {
      const token = await AsyncStorage.getItem('fcmToken');
      if (token) {
        await deleteDeviceToken(token);
        await AsyncStorage.removeItem('fcmToken');
      }
    } catch (error) {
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
          // error handled silently
        }

        // SSE는 알림 로드 실패와 관계없이 연결 시도
        postNotificationStore.connectSSE();

        await this.registerDeviceToken();

        return true;
      }

      throw new Error('사용자 정보를 불러올 수 없습니다.');
    } catch (error) {
      // error handled silently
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
          // error handled silently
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
      // error handled silently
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
      // error handled silently
    }
  }

  async logout() {
    try {
      await this.unregisterDeviceToken();

      const {websocketStore} = require('@/stores/websocketStore');
      chatStore.unsubscribeFromMessages();
      websocketStore.disconnect();

      const {
        postNotificationStore,
      } = require('@/stores/postNotificationStore');
      postNotificationStore.disconnectSSE();
      postNotificationStore.clearAll();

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
      // error handled silently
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
      await postEmailCode(this.userInfo.email);
    } catch (error) {
      // error handled silently
    }
  }

  async fetchMyInfo() {
    try {
      const response: Friend = await getMyInfo();
      runInAction(() => {
        this.myInfo = response;
      });
    } catch (error: any) {
      // error handled silently
    }
  }

  async setSignUp() {
    try {
      await postSignUp(this.loginId, this.password, this.userInfo);
    } catch (error) {
      // error handled silently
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
      // error handled silently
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
