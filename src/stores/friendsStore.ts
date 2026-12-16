import {makeAutoObservable, runInAction} from 'mobx';

import {t} from '@/i18n';
import {getFriendList, deleteFriend, getFriendProfile} from '@/apis';

import {UserInfo, UserProfile} from '../types/accountTypes';
import {Friend, FriendList} from '../types/friendTypes';
import {formatFullName} from '@/utils/nameUtils';

class FriendsStore {
  friendList: Friend[] = [];
  friendCount: number = 0;
  userInfo: UserInfo = {
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    birthday: '',
  };
  userProfile: UserProfile = {
    profileMessage: '',
    profileImageUrl: '',
    profileLink: '',
  };

  constructor() {
    makeAutoObservable(this);
  }

  async fetchFriendList() {
    try {
      const response: FriendList = await getFriendList();
      runInAction(() => {
        this.friendList = response.friendList ?? [];
        this.friendCount = response.friendCount ?? 0;
      });
    } catch (error) {
      runInAction(() => {});
    }
  }

  async fetchFriendProfile(id: number) {
    try {
      const response = await getFriendProfile(id);
      runInAction(() => {
        if (response?.userInfo) {
          this.userInfo = {...response.userInfo};
        }
        if (response?.userProfile) {
          this.userProfile = {...response.userProfile};
        }
      });
    } catch (error: any) {
    }
  }

  async deleteFriend(id: number) {
    try {
      await deleteFriend(id);
      runInAction(() => {
        this.friendList = this.friendList.filter(f => f.id !== id);
        this.friendCount = this.friendList.length;
      });
    } catch (error) {
    }
  }

  // 👇 추가: userId로 친구 정보 찾기
  getFriend = (userId: number): Friend | undefined => {
    return this.friendList.find(friend => friend.id === userId);
  };

  // 👇 추가: userId로 친구 이름 가져오기
  getFriendName = (userId: number): string => {
    const friend = this.getFriend(userId);
    if (!friend) return t('사용자');
    return formatFullName(friend);
  };

  // 👇 추가: userId로 친구 프로필 이미지 가져오기
  getFriendImage = (userId: number): string | undefined => {
    const friend = this.getFriend(userId);
    return friend?.imageUrl;
  };
}

export const friendsStore = new FriendsStore();
