import React, {useEffect} from 'react';
import {NativeModules} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import {SafeAreaView, StatusBar, StyleSheet, View} from 'react-native';
import {RootStackParamList} from '@/types/navigationTypes';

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

const Stack = createStackNavigator<RootStackParamList>();
const DevSettings = NativeModules.DevSettings;

function App(): React.JSX.Element {
  useEffect(() => {
    // 앱이 시작될 때 자동으로 원격 디버깅을 활성화
    if (__DEV__ && DevSettings) {
      DevSettings.setIsDebuggingRemotely(true);
    }
  }, []);

  const globalHeaderStyle = {
    shadowColor: 'transparent',
    elevation: 0,
    borderBottomWidth: 0,
    headerTintColor: '#000000',
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.topSafeArea} />
      {/* <StatusBar barStyle="dark-content" backgroundColor="#fff" /> */}
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerStyle: globalHeaderStyle,
            headerShadowVisible: false,
          }}>
          {/** 회원 관련 */}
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
          {/** 메인 관련 */}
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
});

export default App;
