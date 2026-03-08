import React, {useEffect, useState, useRef} from 'react';
import {NativeModules, Linking} from 'react-native';
import {NavigationContainer, LinkingOptions} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import {NavigationContainerRef} from '@react-navigation/native';
import {
  SafeAreaView,
  StyleSheet,
  View,
  ActivityIndicator,
  useColorScheme,
} from 'react-native';
import {RootStackParamList} from '@/types/navigationTypes';

import {accountStore} from '@/stores/accountStore';
import {chatStore} from '@/stores/chatStore';
import {postNotificationStore} from '@/stores/postNotificationStore';

import Home from '@/pages/home/Home';
import Login from '@/pages/account/Login';
import PhoneNumber from '@/pages/account/PhoneNumber';
import Verification from '@/pages/account/Verification';
import Email from '@/pages/account/Email';
import Password from '@/pages/account/Password';
import Name from '@/pages/account/Name';
import Birthday from '@/pages/account/Birthday';
import ChatRooms from '@/pages/chat/ChatRooms';
import OneChat from '@/pages/chat/OneChat';

import Feed from '@/pages/profile/Feed';
import ProfileEdit from '@/pages/profile/ProfileEdit';
import FriendList from '@/pages/profile/FriendList';
import CameraScreen from '@/pages/camera/CameraScreen';
import QRScanner from '@/pages/camera/QRScanner';
import NewPost from '@/pages/camera/NewPost';
import AllPosts from '@/pages/allposts/AllPosts';
import PostDetail from '@/pages/allposts/PostDetail';
import PostDeleted from '@/pages/profile/PostDeleted';
import AddFriend from '@/pages/profile/AddFriend';
import Map from '@/pages/map/Map';
import Calendar from '@/pages/calendar/Calendar';
import Notifications from '@/pages/notifications/Notifications';
import {InAppNotification} from '@/components/InAppNotification';
import {SSENotificationToast} from '@/components/SSENotificationToast';
import {SSEToastNotification} from '@/stores/sseNotificationToastStore';
import {getChatRooms} from '@/apis/getChatRooms';
import {postAddFriend} from '@/apis/postAddFriend';

const Stack = createStackNavigator<RootStackParamList>();
const DevSettings = NativeModules.DevSettings;

// 딥링크에서 친구 추가 처리
const handleProfileDeepLink = async (url: string) => {
  const profileMatch = url.match(/thebox:\/\/profile\/(\d+)/);
  if (profileMatch) {
    try {
      const result = await postAddFriend(url);
      console.log('✅ 친구 추가 성공:', result);
    } catch (error: any) {
      // 이미 친구이거나 다른 에러인 경우 무시하고 프로필로 이동
      console.log('⚠️ 친구 추가 실패 (무시):', error?.response?.data || error);
    }
  }
};

// 딥링크 설정
const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['thebox://'],
  config: {
    screens: {
      // thebox://post/123 -> PostDetail
      PostDetail: {
        path: 'post/:id',
        parse: {
          id: (id: string) => Number(id),
        },
      },
      // thebox://profile/456 -> FriendFeed
      FriendFeed: {
        path: 'profile/:id',
        parse: {
          id: (id: string) => Number(id),
        },
      },
      // thebox://chat/roomKey -> ChatRoom (채팅방)
      ChatRoom: 'chat/:roomKey',
      // thebox://feed -> MyFeed
      MyFeed: 'feed',
      // thebox://posts -> AllPosts
      AllPosts: 'posts',
      // thebox://notifications -> Notifications
      Notifications: 'notifications',
    },
  },
  // 앱이 꺼져있다가 링크로 열릴 때
  async getInitialURL() {
    const url = await Linking.getInitialURL();
    if (url != null) {
      console.log('📱 Initial URL:', url);
      await handleProfileDeepLink(url);
      return url;
    }
    return null;
  },
  // 앱이 백그라운드에 있다가 링크로 열릴 때
  subscribe(listener) {
    const subscription = Linking.addEventListener('url', async ({url}) => {
      console.log('📱 Deep Link received:', url);
      await handleProfileDeepLink(url);
      listener(url);
    });
    return () => subscription.remove();
  },
};

function App(): React.JSX.Element {
  const colorScheme = useColorScheme();
  const [isReady, setIsReady] = useState(false);
  const [initialRoute, setInitialRoute] =
    useState<keyof RootStackParamList>('Home');
  const navigationRef =
    useRef<NavigationContainerRef<RootStackParamList>>(null);

  useEffect(() => {
    if (__DEV__ && DevSettings) {
      DevSettings.setIsDebuggingRemotely(true);
    }

    const initializeApp = async () => {
      while (!accountStore.isInitialized) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      if (accountStore.userId && accountStore.isLoggedIn && accountStore.accessToken) {
        setInitialRoute('MyFeed');
      } else {
        setInitialRoute('Home');
      }

      setIsReady(true);
    };

    initializeApp();

    return () => {
      postNotificationStore.disconnectSSE();
    };
  }, []);

  if (!isReady) {
    const backgroundColor = colorScheme === 'dark' ? '#000000' : '#ffffff';
    return (
      <View style={[styles.loadingContainer, {backgroundColor}]}>
        <ActivityIndicator size="large" color="#8426ee" />
      </View>
    );
  }

  const handleSSENotificationPress = (notification: SSEToastNotification) => {
    if (notification.eventType === 'FRIEND_ACCEPT') {
      navigationRef.current?.navigate({name: 'FriendFeed', params: {id: notification.fromUserId}} as never);
    } else if (notification.postId != null) {
      navigationRef.current?.navigate({name: 'PostDetail', params: {postId: notification.postId}} as never);
    }
  };

  const handleNotificationPress = async (roomKey: string) => {
    try {
      const chatRooms = await getChatRooms();
      const targetChatRoom = chatRooms.find(room => room.roomKey === roomKey);

      if (targetChatRoom) {
        chatStore.setSelectedChatRoom(targetChatRoom);
        navigationRef.current?.navigate({name: 'ChatRoom'} as never);
      }
    } catch (error) {
      console.error('❌ 채팅방 이동 실패:', error);
    }
  };

  const globalHeaderStyle = {
    shadowColor: 'transparent',
    elevation: 0,
    borderBottomWidth: 0,
    backgroundColor: colorScheme === 'dark' ? '#000000' : '#ffffff',
  };

  const globalHeaderTintColor = colorScheme === 'dark' ? '#ffffff' : '#000000';

  const backgroundColor = colorScheme === 'dark' ? '#000000' : '#ffffff';

  return (
    <View style={[styles.container, {backgroundColor}]}>
      <SafeAreaView style={[styles.topSafeArea, {backgroundColor}]} />
      <NavigationContainer ref={navigationRef} linking={linking}>
        <Stack.Navigator
          initialRouteName={initialRoute}
          screenOptions={{
            headerStyle: globalHeaderStyle,
            headerShadowVisible: false,
            headerTintColor: globalHeaderTintColor,
          }}>
          <Stack.Screen
            name="Home"
            component={Home}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="Login"
            component={Login}
            options={{headerTitle: 'Login', headerBackTitle: ''}}
          />
          <Stack.Screen
            name="Email"
            component={Email}
            options={{headerTitle: 'Create', headerBackTitle: ''}}
          />
          <Stack.Screen
            name="Password"
            component={Password}
            options={{headerTitle: 'Create', headerBackTitle: ''}}
          />
          <Stack.Screen
            name="Name"
            component={Name}
            options={{headerTitle: 'Create', headerBackTitle: ''}}
          />
          <Stack.Screen
            name="Birthday"
            component={Birthday}
            options={{headerTitle: 'Create', headerBackTitle: ''}}
          />
          <Stack.Screen
            name="PhoneNumber"
            component={PhoneNumber}
            options={{headerTitle: 'Create', headerBackTitle: ''}}
          />
          <Stack.Screen
            name="Verification"
            component={Verification}
            options={{headerTitle: 'Create', headerBackTitle: ''}}
          />
          <Stack.Screen
            name="MyFeed"
            component={Feed}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="ProfileEdit"
            component={ProfileEdit}
            options={{headerTitle: 'Edit', headerBackTitle: ''}}
          />
          <Stack.Screen
            name="FriendList"
            component={FriendList}
            options={{headerTitle: 'Friends', headerBackTitle: ''}}
          />
          <Stack.Screen
            name="FriendFeed"
            options={{headerShown: false}}>
            {({route}) => <Feed userId={route.params.id} />}
          </Stack.Screen>
          <Stack.Screen
            name="CameraScreen"
            component={CameraScreen}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="NewPost"
            component={NewPost}
            options={{headerTitle: 'New Post', headerBackTitle: ''}}
          />
          <Stack.Screen
            name="AllPosts"
            component={AllPosts}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="PostDetail"
            component={PostDetail}
            options={{
              headerTitle: 'Post Detail',
              headerBackTitle: '',
            }}
          />
          <Stack.Screen
            name="PostDeleted"
            component={PostDeleted}
            options={{
              headerTitle: '최근 삭제된 게시물',
              headerBackTitle: '',
            }}
          />
          <Stack.Screen
            name="Chat"
            component={ChatRooms}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="ChatRoom"
            component={OneChat}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="Notifications"
            component={Notifications}
            options={{
              headerTitle: 'Notifications',
              headerBackTitle: '',
              headerTintColor: colorScheme === 'dark' ? '#ffffff' : '#000000',
              headerStyle: {
                backgroundColor: colorScheme === 'dark' ? '#000000' : '#ffffff',
              },
            }}
          />
          <Stack.Screen
            name="AddFriend"
            component={AddFriend}
            options={{
              headerTitle: 'Add Your Bestfriend',
              headerBackTitle: '',
              headerTintColor: colorScheme === 'dark' ? '#ffffff' : '#000000',
              headerStyle: {
                backgroundColor: colorScheme === 'dark' ? '#000000' : '#ffffff',
              },
            }}
          />
          <Stack.Screen
            name="Map"
            component={Map}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="Calendar"
            component={Calendar}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="QRScanner"
            component={QRScanner}
            options={{headerShown: false}}
          />
        </Stack.Navigator>
      </NavigationContainer>
      <InAppNotification onPress={handleNotificationPress} />
      <SSENotificationToast onPress={handleSSENotificationPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topSafeArea: {},
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default App;
