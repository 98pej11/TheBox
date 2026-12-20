import {LinkingOptions} from '@react-navigation/native';
import {RootStackParamList} from '@/types/navigationTypes';

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['onus://', 'thebox://'],
  config: {
    screens: {
      // 신규 링크는 onus:// 로 발급하되, 이미 공유됐을 수 있는 기존 thebox:// 링크도 prefixes로 인식한다.
      // 링크를 여는 것만으로는 친구가 되지 않는다. 확인 화면에서 "친구 추가"를 눌러야 추가된다
      InviteConfirm: 'invite/:token',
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
};
