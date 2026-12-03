import {Linking} from 'react-native';
import {LinkingOptions} from '@react-navigation/native';
import {RootStackParamList} from '@/types/navigationTypes';
import {accountStore} from '@/stores/accountStore';
import {postAddFriend} from '@/apis/postAddFriend';
import {NavigationContainerRef} from '@react-navigation/native';

let navigationRef: React.RefObject<NavigationContainerRef<RootStackParamList> | null> | null = null;

export const setNavigationRef = (
  ref: React.RefObject<NavigationContainerRef<RootStackParamList> | null>,
) => {
  navigationRef = ref;
};

// 신규 링크는 onus:// 로 발급하되, 이미 공유됐을 수 있는 기존 thebox:// 링크도 인식한다
const INVITE_URL_PATTERN = /^(?:onus|thebox):\/\/invite\/(.+)$/;

const handleProfileDeepLink = async (url: string) => {
  const inviteMatch = url.match(INVITE_URL_PATTERN);
  if (!inviteMatch) return;

  const token = inviteMatch[1];

  let waited = 0;
  while (!accountStore.isInitialized && waited < 5000) {
    await new Promise<void>(resolve => setTimeout(resolve, 100));
    waited += 100;
  }

  try {
    const result = await postAddFriend(token);
    const friendId = result.data.friend.id;
    navigationRef?.current?.navigate({
      name: 'FriendFeed',
      params: {id: friendId},
    } as never);
  } catch (error: any) {
  }
};

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['onus://', 'thebox://'],
  config: {
    screens: {
      PostDetail: {
        path: 'post/:id',
        parse: {id: (id: string) => Number(id)},
      },
      FriendFeed: {
        path: 'profile/:id',
        parse: {id: (id: string) => Number(id)},
      },
      ChatRoom: 'chat/:roomKey',
      MyFeed: 'feed',
      AllPosts: 'posts',
      Notifications: 'notifications',
    },
  },
  async getInitialURL() {
    const url = await Linking.getInitialURL();
    if (url != null) {
      const isInvite = INVITE_URL_PATTERN.test(url);
      await handleProfileDeepLink(url);
      return isInvite ? null : url;
    }
    return null;
  },
  subscribe(listener) {
    const subscription = Linking.addEventListener('url', async ({url}) => {
      const isInvite = INVITE_URL_PATTERN.test(url);
      await handleProfileDeepLink(url);
      if (!isInvite) {
        listener(url);
      }
    });
    return () => subscription.remove();
  },
};
