import {makeAutoObservable, runInAction} from 'mobx';

import {getFriendList} from '../apis/getFriendList';
import {deleteFriend} from '../apis/deleteFriend';
import {getFriendProfile} from '../apis/getFriendProfile';

import {UserInfo, UserProfile} from '../types/accountTypes';
import {Friend, FriendList} from '../types/friendTypes';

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
      console.log('친구목록을 불러옵니다', response);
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
      console.log('👤 [friendsStore] fetchFriendProfile 응답:', JSON.stringify(response, null, 2));
      runInAction(() => {
        if (response?.userInfo) {
          this.userInfo = {...response.userInfo};
        }
        if (response?.userProfile) {
          this.userProfile = {...response.userProfile};
        }
      });
    } catch (error: any) {
      console.log('❌ [friendsStore] fetchFriendProfile 실패:', error?.response?.status, error?.response?.data || error?.message);
    }
  }

  async deleteFriend(id: number) {
    try {
      const response = await deleteFriend(id);
      console.log(response);
      runInAction(() => {
        this.friendList = this.friendList.filter(f => f.id !== id);
        this.friendCount = this.friendList.length;
      });
    } catch (error) {
      console.error('친구 삭제 실패:', error);
    }
  }

  // 👇 추가: userId로 친구 정보 찾기
  getFriend = (userId: number): Friend | undefined => {
    return this.friendList.find(friend => friend.id === userId);
  };

  // 👇 추가: userId로 친구 이름 가져오기
  getFriendName = (userId: number): string => {
    const friend = this.getFriend(userId);
    if (!friend) return '사용자';
    return `${friend.lastName} ${friend.firstName}`;
  };

  // 👇 추가: userId로 친구 프로필 이미지 가져오기
  getFriendImage = (userId: number): string | undefined => {
    const friend = this.getFriend(userId);
    return friend?.imageUrl;
  };
}

export const friendsStore = new FriendsStore();
