import React, {useEffect, useState, useRef} from 'react'; // 👈 useRef 추가
import {NativeModules} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import {NavigationContainerRef} from '@react-navigation/native';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  View,
  ActivityIndicator,
} from 'react-native'; // 👈 ActivityIndicator 추가
import {RootStackParamList} from '@/types/navigationTypes';

// WebSocket Store
import {websocketStore} from '@/stores/websocketStore';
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

import MyFeed from '@/pages/profile/MyFeed';
import ProfileEdit from '@/pages/profile/ProfileEdit';
import FriendList from '@/pages/profile/FriendList';
import FriendFeed from '@/pages/profile/FriendFeed';
import CameraScreen from '@/pages/camera/CameraScreen';
import NewPost from '@/pages/camera/NewPost';
import AllPosts from '@/pages/allposts/AllPosts';
import PostDetail from '@/pages/allposts/PostDetail';
import PostDeleted from '@/pages/profile/PostDeleted';
import {InAppNotification} from '@/components/InAppNotification';
import {getChatRooms} from '@/apis/getChatRooms';

const Stack = createStackNavigator<RootStackParamList>();
const DevSettings = NativeModules.DevSettings;

function App(): React.JSX.Element {
  const [isReady, setIsReady] = useState(false); // 👈 추가
  const [initialRoute, setInitialRoute] =
    useState<keyof RootStackParamList>('Home'); // 👈 추가
  const navigationRef =
    useRef<NavigationContainerRef<RootStackParamList>>(null);

  useEffect(() => {
    if (__DEV__ && DevSettings) {
      DevSettings.setIsDebuggingRemotely(true);
    }

    // 👇 수정: 초기화 로직
    const initializeApp = async () => {
      console.log('🚀 앱 초기화 시작...');

      // accountStore 초기화 대기
      while (!accountStore.isInitialized) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      const userId = accountStore.userId;
      const isLoggedIn = accountStore.isLoggedIn;

      console.log('👤 Current userId:', userId);
      console.log('🔐 Is logged in:', isLoggedIn);

      if (userId && isLoggedIn) {
        console.log('✅ 로그인 상태 - MyFeed로 시작');

        // 👇 알림 시스템 초기화
        try {
          await postNotificationStore.fetchNotifications(); // 기존 알림 로드
          postNotificationStore.connectSSE(); // SSE 연결
          console.log('✅ 알림 시스템 초기화 완료');
        } catch (error) {
          console.error('❌ 알림 시스템 초기화 실패:', error);
        }

        setInitialRoute('MyFeed'); // 👈 로그인 상태면 MyFeed
      } else {
        console.log('⚠️ 로그인 안 됨 - Home으로 시작');
        setInitialRoute('Home'); // 👈 비로그인 상태면 Home
      }

      setIsReady(true); // 👈 초기화 완료
    };

    initializeApp();

    return () => {
      console.log('🛑 앱 종료');
      // 👇 SSE 연결 종료
      postNotificationStore.disconnectSSE();
    };
  }, []);

  const globalHeaderStyle = {
    shadowColor: 'transparent',
    elevation: 0,
    borderBottomWidth: 0,
    headerTintColor: '#000000',
  };

  // 👇 추가: 로딩 화면
  if (!isReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8426ee" />
      </View>
    );
  }

  const handleNotificationPress = async (roomKey: string) => {
    console.log('📢 알림 클릭:', roomKey);

    try {
      // 모든 채팅방 정보 가져오기
      const chatRooms = await getChatRooms();

      // roomKey에 해당하는 채팅방 찾기
      const targetChatRoom = chatRooms.find(room => room.roomKey === roomKey);

      if (targetChatRoom) {
        // 채팅방 정보 설정
        chatStore.setSelectedChatRoom(targetChatRoom);

        // 채팅방으로 이동
        navigationRef.current?.navigate('ChatRoom');
        console.log('✅ 채팅방으로 이동:', targetChatRoom.roomKey);
      } else {
        console.log('⚠️ 채팅방을 찾을 수 없습니다:', roomKey);
      }
    } catch (error) {
      console.error('❌ 채팅방 이동 실패:', error);
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.topSafeArea} />
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator
          initialRouteName={initialRoute} // 👈 동적으로 변경
          screenOptions={{
            headerStyle: globalHeaderStyle,
            headerShadowVisible: false,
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
            component={MyFeed}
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
            component={FriendFeed}
            options={{headerShown: false}}
          />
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
              headerTintColor: '#000000',
            }}
          />
          <Stack.Screen
            name="PostDeleted"
            component={PostDeleted}
            options={{
              headerTitle: '최근 삭제된 게시물',
              headerBackTitle: '',
              headerTintColor: '#000000',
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
        </Stack.Navigator>
      </NavigationContainer>
      <InAppNotification onPress={handleNotificationPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  topSafeArea: {
    backgroundColor: '#fff',
  },
  // 👇 추가: 로딩 화면 스타일
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});

export default App;
