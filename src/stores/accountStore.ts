import {action, runInAction, makeAutoObservable} from 'mobx';
import AsyncStorage from '@react-native-async-storage/async-storage'; // 👈 추가

import {postLogin} from '../apis/postLogin';
import {postSignUp} from '../apis/postSignUp';
import {UserInfo, UserProfile} from '../types/accountTypes';
import {postEmailCode} from '../apis/postEmailCode';
import {getMyProfile} from '../apis/getMyProfile';
import {getMyInfo} from '../apis/getMyInfo';
import {getFriendList} from '../apis/getFriendList';
import {friendsStore} from './friendsStore';
import {Friend} from '../types/friendTypes';
import {chatStore} from '@/stores/chatStore';

class AccountStore {
  loginId: string = '';
  password: string = '';
  userId: number | null = null; // 👈 null로 변경
  userInfo: UserInfo = {
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    birthday: '',
  };
  digitCode: string = '';
  accessToken: string = '';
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
  isInitialized: boolean = false; // 👈 초기화 여부

  constructor() {
    makeAutoObservable(this, {setLogin: action});
    this.loadFromStorage(); // 👈 추가: 저장된 정보 불러오기
  }

  async loadFromStorage() {
    try {
      console.log('🔄 저장된 로그인 정보 불러오는 중...');
      const [storedToken, storedUserId] = await Promise.all([
        AsyncStorage.getItem('accessToken'),
        AsyncStorage.getItem('userId'),
      ]);

      if (storedToken && storedUserId) {
        console.log('✅ 저장된 로그인 정보 발견');

        // 👇 토큰을 먼저 설정 (인터셉터가 사용할 수 있도록)
        runInAction(() => {
          this.accessToken = storedToken;
          this.userId = Number(storedUserId);
        });

        console.log('🔑 토큰 설정 완료, 자동 로그인 시도...');

        // 자동 로그인 시도
        const success = await this.autoLogin();

        if (!success) {
          console.log('⚠️ 자동 로그인 실패 - 저장소 정리됨');
        }
      } else {
        console.log('⚠️ 저장된 로그인 정보 없음');
      }
    } catch (error) {
      console.error('❌ 로그인 정보 불러오기 실패:', error);
      await this.clearStorageOnly();
    } finally {
      runInAction(() => {
        this.isInitialized = true; // 👈 이제 초기화 완료
      });
    }
  }

  async setLogin() {
    try {
      const res = await postLogin(this.loginId, this.password);
      console.log('로그인 응답:', res);

      runInAction(() => {
        this.accessToken = res.accessToken;
      });

      // AsyncStorage에 저장
      await AsyncStorage.setItem('accessToken', res.accessToken);

      await Promise.all([this.fetchMyInfo(), friendsStore.fetchFriendList()]);

      console.log('myInfo:', this.myInfo);

      // userId도 저장
      if (this.myInfo && this.myInfo.id) {
        await AsyncStorage.setItem('userId', this.myInfo.id.toString());
        runInAction(() => {
          this.userId = this.myInfo.id;
        });

        // 👇 수정: websocketStore 사용
        console.log('===== WebSocket 초기화 시작 =====');
        const {websocketStore} = require('@/stores/websocketStore');
        websocketStore.connect(this.myInfo.id);
        chatStore.subscribeToMessages();
        console.log('===== WebSocket 초기화 호출 완료 =====');
      } else {
        console.error('myInfo가 없어서 WebSocket 초기화 안 함');
      }
    } catch (error) {
      console.log('로그인 실패', error);
    }
  }

  async autoLogin() {
    try {
      console.log('🔐 자동 로그인 시도... (토큰 이미 설정됨)');

      // 이제 fetchMyInfo는 토큰이 있는 상태로 호출됨
      await Promise.all([this.fetchMyInfo(), friendsStore.fetchFriendList()]);

      if (this.myInfo && this.myInfo.id && this.accessToken) {
        console.log('===== WebSocket 초기화 시작 (자동 로그인) =====');

        const {websocketStore} = require('@/stores/websocketStore');
        websocketStore.connect(this.myInfo.id);
        chatStore.subscribeToMessages();

        console.log('✅ 자동 로그인 성공');
        return true;
      } else {
        console.log('⚠️ myInfo 없음 - 자동 로그인 실패');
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
      console.log('🧹 저장소 정리 중...');
      await AsyncStorage.multiRemove(['accessToken', 'userId']);

      runInAction(() => {
        this.accessToken = '';
        this.userId = null;
      });

      console.log('✅ 저장소 정리 완료');
    } catch (error) {
      console.error('❌ 저장소 정리 실패:', error);
    }
  }
  // 로그아웃도 수정
  async logout() {
    try {
      console.log('🚪 로그아웃 중...');

      // 👇 수정: websocketStore 연결 해제
      const {websocketStore} = require('@/stores/websocketStore');
      chatStore.unsubscribeFromMessages();
      websocketStore.disconnect();

      // AsyncStorage 삭제
      await AsyncStorage.multiRemove(['accessToken', 'userId']);

      // 상태 초기화
      runInAction(() => {
        this.accessToken = '';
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

      console.log('✅ 로그아웃 완료');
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

  sendEmailCode() {
    console.log(this.userInfo.email);
    postEmailCode(this.userInfo.email)
      .then((res: any) => {
        runInAction(() => {
          console.log(res);
          this.digitCode = res.data;
        });
      })
      .catch(error => {
        console.log('실패', error);
      });
  }

  async fetchMyInfo() {
    try {
      const response: Friend = await getMyInfo();
      console.log(response);
      runInAction(() => {
        this.myInfo = response;
      });
    } catch (error) {
      runInAction(() => {});
    }
  }

  setSignUp() {
    console.log('요청', this.loginId, this.password, this.userInfo);
    postSignUp(this.loginId, this.password, this.userInfo)
      .then((res: any) => {
        console.log('성공', res);
        runInAction(() => {
          console.log(res);
        });
      })
      .catch(error => {
        console.log('실패', error);
        runInAction(() => {});
      });
  }

  async fetchMyProfile() {
    try {
      const response = await getMyProfile();
      console.log('내 프로필 정보:', response);

      this.userId = response.userId || null;
      this.loginId = response.loginId || '';
      this.userInfo = {...response.userInfo};
      this.userProfile = {...response.userProfile};
    } catch (error) {
      console.error('프로필 불러오기 실패:', error);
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
