import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(relativeTime);

import React, {useEffect} from 'react';
import {observer} from 'mobx-react-lite';
import {
  useFonts,
  NotoSansKR_400Regular,
  NotoSansKR_500Medium,
  NotoSansKR_600SemiBold,
  NotoSansKR_700Bold,
} from '@expo-google-fonts/noto-sans-kr';
import {Syne_800ExtraBold} from '@expo-google-fonts/syne';
import {NavigationContainer, DefaultTheme, DarkTheme} from '@react-navigation/native';
import {createStackNavigator, TransitionPresets} from '@react-navigation/stack';
import {CaretLeft} from 'phosphor-react-native';
import {NavigationContainerRef} from '@react-navigation/native';
import {
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
  View,
  ActivityIndicator,
  useColorScheme,
  LogBox,
} from 'react-native';
import {RootStackParamList} from '@/types/navigationTypes';
import {getTheme} from '@/styles/colors';

import {accountStore} from '@/stores/accountStore';
import {chatStore} from '@/stores/chatStore';
import {postNotificationStore} from '@/stores/postNotificationStore';

import {linking} from '@/navigation/linking';
import {getChatRooms} from '@/apis/getChatRooms';
import {SSEToastNotification} from '@/stores/sseNotificationToastStore';

import Home from '@/pages/Home/Home';
import Login from '@/pages/Account/Login';
import FindPassword from '@/pages/Account/FindPassword';
import PhoneNumber from '@/pages/Account/PhoneNumber';
import Verification from '@/pages/Account/Verification';
import Email from '@/pages/Account/Email';
import Password from '@/pages/Account/Password';
import Name from '@/pages/Account/Name';
import Birthday from '@/pages/Account/Birthday';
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
import InviteConfirm from '@/pages/profile/InviteConfirm';
import Wishlist from '@/pages/wishlist/Wishlist';
import RecordHub from '@/pages/record/RecordHub';
import CalendarDay from '@/pages/calendar/CalendarDay';
import Notifications from '@/pages/notifications/Notifications';
import AccountSettings from '@/pages/settings/AccountSettings';
import NotificationSettings from '@/pages/settings/NotificationSettings';
import PasswordChange from '@/pages/settings/PasswordChange';
import DeleteAccount from '@/pages/settings/DeleteAccount';
import BlockedUsers from '@/pages/settings/BlockedUsers';
import Support from '@/pages/settings/Support';
import Report from '@/pages/report/Report';
import {InAppNotification} from '@/components/InAppNotification';
import {SSENotificationToast} from '@/components/SSENotificationToast';
import {Toast} from '@/components/Toast';
import {t} from '@/i18n';

// 알림 스트림(SSE)이 끊기면 event-source-polyfill이 재연결을 예약하면서 오류를 직접 console.error로 찍는다.
// 재연결은 라이브러리와 postNotificationStore가 처리하므로 개발 빌드의 빨간 LogBox만 숨긴다.
// (axios 네트워크 오류는 "Network Error"라 이 패턴에 걸리지 않는다)
LogBox.ignoreLogs(['NetworkError', /No activity within \d+ milliseconds/]);

const Stack = createStackNavigator<RootStackParamList>();
const navigationRef = React.createRef<NavigationContainerRef<RootStackParamList>>();

const App = observer(() => {
  const colorScheme = useColorScheme();
  const theme = getTheme(colorScheme);
  const backgroundColor = theme.background;

  const [fontsLoaded] = useFonts({
    NotoSansKR_400Regular,
    NotoSansKR_500Medium,
    NotoSansKR_600SemiBold,
    NotoSansKR_700Bold,
    Syne_800ExtraBold,
  });

  useEffect(() => {
    return () => {
      postNotificationStore.disconnectSSE();
    };
  }, []);

  // 폰트 로드 + accountStore 초기화 대기 (observer가 자동 반응)
  if (!fontsLoaded || !accountStore.isInitialized) {
    return (
      <View style={[styles.loadingContainer, {backgroundColor}]}>
        <ActivityIndicator size="large" color={theme.brand} />
      </View>
    );
  }

  const initialRoute = accountStore.isLoggedIn ? 'MyFeed' : 'Home';

  const handleSSENotificationPress = (notification: SSEToastNotification) => {
    if (notification.eventType === 'INQUIRY_REPLIED') {
      // 답변 전문은 알림 목록에서 확인한다
      navigationRef.current?.navigate({name: 'Notifications'} as never);
    } else if (
      notification.eventType === 'FRIEND_ACCEPT' &&
      notification.fromUserId != null
    ) {
      navigationRef.current?.navigate({
        name: 'FriendFeed',
        params: {id: notification.fromUserId},
      } as never);
    } else if (notification.postId != null) {
      navigationRef.current?.navigate({
        name: 'PostDetail',
        params: {postId: notification.postId},
      } as never);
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
    }
  };

  const globalHeaderStyle = {
    shadowColor: 'transparent',
    elevation: 0,
    borderBottomWidth: 0,
    backgroundColor,
  };

  const globalHeaderTintColor = theme.text;

  // 화면 전환 중 드러나는 네비게이터 기본 배경까지 팔레트를 따르게 한다
  const baseNavigationTheme = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseNavigationTheme,
    colors: {
      ...baseNavigationTheme.colors,
      primary: theme.brand,
      background: theme.background,
      card: theme.background,
      text: theme.text,
      border: theme.border,
    },
  };

  return (
    <View style={[styles.container, {backgroundColor}]}>
      <SafeAreaView style={[styles.topSafeArea, {backgroundColor}]} />
      <NavigationContainer ref={navigationRef} linking={linking} theme={navigationTheme}>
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
            options={{headerTitle: t('로그인'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="FindPassword"
            component={FindPassword}
            options={{headerTitle: t('비밀번호 찾기'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="Email"
            component={Email}
            options={{headerTitle: t('계정 만들기'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="Password"
            component={Password}
            options={{headerTitle: t('계정 만들기'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="Name"
            component={Name}
            options={{headerTitle: t('계정 만들기'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="Birthday"
            component={Birthday}
            options={{headerTitle: t('계정 만들기'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="PhoneNumber"
            component={PhoneNumber}
            options={{headerTitle: t('계정 만들기'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="Verification"
            component={Verification}
            options={{headerTitle: t('계정 만들기'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="MyFeed"
            component={Feed}
            // 탭 화면: 가장자리 스와이프 뒤로 가기가 쌓인 스택을 따라
            // 예측 불가한 화면으로 이동하므로 끈다 (다른 탭 화면도 동일)
            options={{headerShown: false, gestureEnabled: false}}
          />
          <Stack.Screen
            name="ProfileEdit"
            component={ProfileEdit}
            options={{headerTitle: t('프로필 수정'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="FriendList"
            component={FriendList}
            options={{headerTitle: t('친구'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="Wishlist"
            component={Wishlist}
            options={{headerTitle: t('위시리스트'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="FriendFeed"
            options={{headerShown: false}}>
            {({route}) => <Feed userId={route.params.id} />}
          </Stack.Screen>
          <Stack.Screen
            name="CameraScreen"
            component={CameraScreen}
            options={{
              headerShown: false,
              // 아래로 쓸어내려 닫기 — 미리보기·녹화 중에는 CameraScreen이 gestureEnabled를 끈다
              ...TransitionPresets.ModalSlideFromBottomIOS,
              gestureEnabled: true,
              // 화면 위쪽 절반(미리보기 영역)에서 시작한 스와이프만 받는다.
              // 하단 셔터·모드 버튼 근처는 제외해 오동작을 막는다
              gestureResponseDistance: 450,
            }}
          />
          <Stack.Screen
            name="NewPost"
            component={NewPost}
            options={{headerTitle: t('새 게시물'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="AllPosts"
            component={AllPosts}
            options={{headerShown: false, gestureEnabled: false}}
          />
          <Stack.Screen
            name="PostDetail"
            component={PostDetail}
            options={{headerTitle: t('게시물'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="PostDeleted"
            component={PostDeleted}
            options={{headerTitle: t('최근 삭제된 게시물'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="Chat"
            component={ChatRooms}
            options={{headerShown: false, gestureEnabled: false}}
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
              headerTitle: t('알림'),
              headerBackTitle: '',
              headerTintColor: globalHeaderTintColor,
              headerStyle: {backgroundColor},
            }}
          />
          <Stack.Screen
            name="AddFriend"
            component={AddFriend}
            options={{
              headerTitle: t('친한 친구 추가하기'),
              headerBackTitle: '',
              headerTintColor: globalHeaderTintColor,
              headerStyle: {backgroundColor},
            }}
          />
          <Stack.Screen
            name="Record"
            component={RecordHub}
            options={{headerShown: false, gestureEnabled: false}}
          />
          <Stack.Screen
            name="QRScanner"
            component={QRScanner}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="InviteConfirm"
            component={InviteConfirm}
            options={{
              headerTitle: t('친구 초대'),
              headerBackTitle: '',
              headerTintColor: globalHeaderTintColor,
              headerStyle: {backgroundColor},
            }}
          />
          <Stack.Screen
            name="CalendarDay"
            component={CalendarDay}
            options={({route}) => ({
              headerTitle: route.params.date,
              headerBackTitle: '',
            })}
          />
          <Stack.Screen
            name="AccountSettings"
            component={AccountSettings}
            options={{headerTitle: t('계정 관리'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="NotificationSettings"
            component={NotificationSettings}
            options={{headerTitle: t('알림 설정'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="PasswordChange"
            component={PasswordChange}
            options={{headerTitle: t('비밀번호 변경'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="BlockedUsers"
            component={BlockedUsers}
            options={{headerTitle: t('사용자 차단 관리'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="DeleteAccount"
            component={DeleteAccount}
            options={{headerTitle: t('회원 탈퇴'), headerBackTitle: ''}}
          />
          <Stack.Screen
            name="Support"
            component={Support}
            options={({navigation}) => ({
              headerTitle: t('고객센터'),
              headerBackTitle: '',
              // 뒤로 갈 곳이 없으면(알림 등으로 바로 진입) 마이피드로 보낸다
              headerLeft: () => (
                <TouchableOpacity
                  style={styles.headerBackButton}
                  hitSlop={{top: 12, bottom: 12, left: 12, right: 12}}
                  accessibilityRole="button"
                  accessibilityLabel={t('뒤로 가기')}
                  onPress={() => {
                    if (navigation.canGoBack()) {
                      navigation.goBack();
                    } else {
                      navigation.reset({index: 0, routes: [{name: 'MyFeed'}]});
                    }
                  }}>
                  <CaretLeft size={24} color={globalHeaderTintColor} />
                </TouchableOpacity>
              ),
            })}
          />
          <Stack.Screen
            name="Report"
            component={Report}
            options={{headerTitle: t('신고하기'), headerBackTitle: ''}}
          />
        </Stack.Navigator>
      </NavigationContainer>
      <InAppNotification onPress={handleNotificationPress} />
      <SSENotificationToast onPress={handleSSENotificationPress} />
      <Toast />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerBackButton: {
    paddingHorizontal: 16,
  },
  topSafeArea: {},
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default App;
