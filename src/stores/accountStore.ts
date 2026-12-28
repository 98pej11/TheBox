import {action, runInAction, makeAutoObservable} from 'mobx';
import {AppState, NativeEventSubscription, Platform} from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {postLogin, postSignUp, postEmailCode, getMyProfile, getMyInfo, postDeviceToken, deleteDeviceToken} from '@/apis';
import {UserInfo, UserProfile} from '../types/accountTypes';
import {friendsStore} from './friendsStore';
import {Friend} from '../types/friendTypes';
import {chatStore} from '@/stores/chatStore';

// 응답이 없거나(네트워크·서버 꺼짐) 5xx면 일시적인 실패로 보고 세션을 유지한다
const isTransientError = (error: any) =>
  !error?.response || error.response.status >= 500;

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
  // 탈퇴 후 30일 안에 다시 로그인해 계정이 복구됐는지 (마지막 로그인 응답 기준)
  accountRestored: boolean = false;

  constructor() {
    makeAutoObservable<this, 'retrySubscription'>(this, {
      setLogin: action,
      retrySubscription: false,
    });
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
      // error handled silently
      await this.clearStorageOnly();
    } finally {
      runInAction(() => {
        this.isInitialized = true;
      });
    }
  }

  async registerDeviceToken() {
    try {
      // iOS 전용, Firebase 없이 APNs 기기 토큰을 그대로 서버에 등록한다
      if (Platform.OS !== 'ios' || !Device.isDevice) {
        return;
      }
      const {status: existing} = await Notifications.getPermissionsAsync();
      const {status} =
        existing === 'granted'
          ? {status: existing}
          : await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        return;
      }
      const {data: token} = await Notifications.getDevicePushTokenAsync();
      await postDeviceToken(token);
      await AsyncStorage.setItem('fcmToken', token);
    } catch (error) {
      // 권한 거부·푸시 entitlement 없음 등은 앱 사용을 막지 않는다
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
        this.accountRestored = res.accountRestored === true;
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

        // 푸시 등록은 권한 팝업·APNs 응답을 기다리므로 로그인을 막지 않게 기다리지 않는다
        this.registerDeviceToken();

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
      // fetchMyInfo는 에러를 삼키므로 여기서는 getMyInfo를 직접 불러 실패 원인을 구분한다
      try {
        const info: Friend = await getMyInfo();
        runInAction(() => {
          this.myInfo = info;
        });
      } catch (error: any) {
        // 서버가 꺼져 있거나(02:00~09:00) 네트워크/5xx 오류면 저장된 세션을 그대로 둔다.
        // 토큰 만료(401)는 axios 인터셉터가 갱신하고, 갱신마저 실패하면 인터셉터가 세션을 지운다.
        if (isTransientError(error)) {
          this.retryAutoLoginOnForeground();
          return true;
        }
        throw error;
      }
      await friendsStore.fetchFriendList();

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

        // 푸시 등록은 권한 팝업·APNs 응답을 기다리므로 로그인을 막지 않게 기다리지 않는다
        this.registerDeviceToken();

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

  // 서버가 돌아왔을 때 내 정보·알림·SSE를 다시 붙이도록, 앱이 다시 활성화되면 한 번 재시도한다
  private retrySubscription: NativeEventSubscription | null = null;
  private retryAutoLoginOnForeground() {
    if (this.retrySubscription) {
      return;
    }
    this.retrySubscription = AppState.addEventListener('change', state => {
      if (state !== 'active' || !this.accessToken) {
        return;
      }
      this.retrySubscription?.remove();
      this.retrySubscription = null;
      this.autoLogin();
    });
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

  // 발송 실패를 삼키면 사용자는 오지 않는 메일을 기다리게 된다 — 결과를 돌려줘 화면에서 안내한다
  async sendEmailCode(): Promise<boolean> {
    try {
      await postEmailCode(this.userInfo.email);
      return true;
    } catch (error) {
      return false;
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
    // 에러를 삼키면 가입이 실패해도 화면이 "성공"으로 안내한다 — 호출한 화면에서 처리한다
    await postSignUp(this.loginId, this.password, this.userInfo);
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
