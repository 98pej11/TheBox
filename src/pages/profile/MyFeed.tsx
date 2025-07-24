import React, {useEffect} from 'react';
import {StyleSheet, SafeAreaView} from 'react-native';
import Footer from '@/components/Footer';

import Profile from '@/pages/profile/MyProfile';
import PostList from '@/pages/profile/PostList';
import {observer} from 'mobx-react-lite';
import {accountStore} from '@/stores/accountStore';
import Menu from '@/pages/profile/Menu';

export default observer(function MyFeed() {
  useEffect(() => {
    if (accountStore.accessToken) {
      accountStore.fetchMyProfile();
    }
  }, [accountStore.accessToken]);

  return (
    <SafeAreaView style={styles.container}>
      <Menu />
      <Profile />
      <PostList />
      <Footer />
    </SafeAreaView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1, // 전체 화면을 채우도록 설정
    justifyContent: 'flex-start', // 기본적인 내용 배치를 위로 설정 (기본값이므로 선택사항)
    backgroundColor: '#fff',
  },
});
