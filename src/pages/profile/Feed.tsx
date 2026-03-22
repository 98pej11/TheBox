import React, {useEffect} from 'react';
import {StyleSheet, SafeAreaView, useColorScheme} from 'react-native';
import Footer from '@/components/Footer';
import Profile from '@/pages/profile/Profile';
import PostList from '@/pages/profile/PostList';
import Menu from '@/pages/profile/Menu';
import {observer} from 'mobx-react-lite';
import {accountStore} from '@/stores/accountStore';
import {friendsStore} from '@/stores/friendsStore';
import {RouteProp} from '@react-navigation/native';
import {RootStackParamList} from '@/types/navigationTypes';
import {Colors} from '@/styles/colors';

type FeedRouteProp = RouteProp<RootStackParamList, 'FriendFeed'>;

interface FeedProps {
  userId?: number;
}

export default observer(function Feed({userId}: FeedProps) {
  const isOwnProfile = !userId || userId === accountStore.userId;
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  useEffect(() => {
    if (!accountStore.accessToken) return;
    if (isOwnProfile) {
      accountStore.fetchMyProfile();
    } else if (userId) {
      friendsStore.fetchFriendProfile(userId);
    }
  }, [accountStore.accessToken, isOwnProfile, userId]);

  return (
    <SafeAreaView
      style={[styles.container, {backgroundColor: theme.background}]}>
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
