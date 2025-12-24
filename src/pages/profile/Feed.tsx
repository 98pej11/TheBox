import React, {useEffect} from 'react';
import {StyleSheet, SafeAreaView, useColorScheme} from 'react-native';
import Footer from '@/components/Footer';
import Profile from '@/pages/profile/Profile';
import PostList from '@/pages/profile/PostList';
import Menu from '@/pages/profile/Menu';
import {observer} from 'mobx-react-lite';
import {accountStore} from '@/stores/accountStore';
import {RouteProp, useRoute} from '@react-navigation/native';
import {RootStackParamList} from '@/types/navigationTypes';
import {Colors} from '@/styles/colors';

type FeedRouteProp = RouteProp<RootStackParamList, 'FriendFeed'>;

interface FeedProps {
  userId?: number; // undefined면 내 피드, 있으면 친구 피드
}

export default observer(function Feed({userId}: FeedProps) {
  const isOwnProfile = !userId || userId === accountStore.userId;
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  useEffect(() => {
    if (accountStore.accessToken && isOwnProfile) {
      accountStore.fetchMyProfile();
    }
  }, [accountStore.accessToken, isOwnProfile]);

  return (
    <SafeAreaView style={[styles.container, {backgroundColor: theme.background}]}>
      <Menu />
      <Profile isOwnProfile={isOwnProfile} userId={userId} />
      <PostList type={isOwnProfile ? 'my' : 'friend'} userId={userId} />
      <Footer />
    </SafeAreaView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
  },
});
