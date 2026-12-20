import {makeAutoObservable, runInAction} from 'mobx';

import {t} from '@/i18n';
import {getFriendList, deleteFriend, getFriendProfile, postBlockFriend} from '@/apis';
import {showToast} from '@/stores/toastStore';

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

  // 차단 — 결과는 토스트로 알리고 성공 여부를 돌려준다 (호출한 화면이 닫을지 정하게)
  async blockFriend(id: number): Promise<boolean> {
    try {
      await postBlockFriend(id);
    } catch {
      showToast(t('차단하지 못했어요. 잠시 후 다시 시도해 주세요.'));
      return false;
    }
    runInAction(() => {
      this.friendList = this.friendList.filter(f => f.id !== id);
      this.friendCount = this.friendList.length;
    });
    // 그 사람과의 채팅 화면이 열려 있으면 닫는다 (OneChat이 selectedChatRoom이 비면 뒤로 간다)
    // chatStore → accountStore를 바로 import하면 순환·네이티브 모듈이 딸려 와서, 쓸 때 불러온다 (chatStore와 같은 방식)
    const {chatStore} = require('@/stores/chatStore');
    if (chatStore.selectedChatRoom?.userSummary.userId === id) {
      chatStore.clearSelectedChatRoom();
    }
    showToast(t('차단했어요.'));
    return true;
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
