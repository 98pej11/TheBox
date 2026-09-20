import React, {useEffect, useState} from 'react';
import {View, StyleSheet, FlatList, Image, TouchableOpacity, ActivityIndicator, useColorScheme, SafeAreaView, Dimensions, } from 'react-native';
import {AppText} from '@/components/AppText';
import {useRoute, RouteProp, useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {observer} from 'mobx-react-lite';
import {Colors} from '@/styles/colors';
import {getCalendarDay, CalendarPost} from '@/apis';
import {RootStackParamList} from '@/types/navigationTypes';
import {accountStore} from '@/stores/accountStore';
import {friendsStore} from '@/stores/friendsStore';
import {formatFullName} from '@/utils/nameUtils';

const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

type CalendarDayRouteProp = RouteProp<RootStackParamList, 'CalendarDay'>;

const PostCard = observer(function PostCard({post}: {post: CalendarPost}) {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const isOwnPost = accountStore.userId != null && post.userId === accountStore.userId;
  const friend = isOwnPost ? null : friendsStore.getFriend(post.userId);

  const profileImage = isOwnPost
    ? accountStore.userProfile.profileImageUrl
    : friend?.imageUrl;

  const userName = isOwnPost
    ? formatFullName(accountStore.userInfo)
    : friend
    ? formatFullName(friend)
    : `user ${post.userId}`;

  const handleUserPress = () => {
    if (isOwnPost) {
      navigation.navigate('MyFeed');
    } else {
      navigation.navigate('FriendFeed', {id: post.userId});
    }
  };

  const handlePostPress = () => {
    navigation.navigate('PostDetail', {postId: post.id});
  };

  return (
    <View style={[styles.page, {backgroundColor: theme.background}]}>
      {/* 상단 유저 정보 */}
      <TouchableOpacity style={styles.userRow} onPress={handleUserPress} activeOpacity={0.7}>
        {profileImage ? (
          <Image source={{uri: profileImage}} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder, {backgroundColor: theme.border}]}>
            <AppText style={[styles.avatarInitial, {color: theme.textSecondary}]}>
              {userName.charAt(0).toUpperCase()}
            </AppText>
          </View>
        )}
        <AppText style={[styles.userName, {color: theme.text}]}>{userName}</AppText>
      </TouchableOpacity>

      {/* 포스트 이미지 카드 */}
      <TouchableOpacity
        style={[styles.postCard, {backgroundColor: colorScheme === 'dark' ? '#1a1a1a' : '#f5f5f5'}]}
        onPress={handlePostPress}
        activeOpacity={0.9}>
        <Image
          source={{uri: post.contentUrl}}
          style={styles.postImage}
          resizeMode="cover"
        />
      </TouchableOpacity>
    </View>
  );
});

export default observer(function CalendarDay() {
  const route = useRoute<CalendarDayRouteProp>();
  const {date} = route.params;
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const [posts, setPosts] = useState<CalendarPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const fetchData = async () => {
      try {
        const response = await getCalendarDay(date);
        setPosts(response.data.posts);
      } catch (e: any) {
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [date]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, {backgroundColor: theme.background}]}>
        <ActivityIndicator size="large" color={theme.text} />
      </SafeAreaView>
    );
  }

  if (posts.length === 0) {
    return (
      <SafeAreaView style={[styles.container, {backgroundColor: theme.background}]}>
        <AppText style={[styles.emptyText, {color: theme.textSecondary}]}>
          게시물이 없습니다.
        </AppText>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, {backgroundColor: theme.background}]}>
      <FlatList
        data={posts}
        keyExtractor={item => String(item.id)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        renderItem={({item}) => <PostCard post={item} />}
      />
    </SafeAreaView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  page: {
    width: SCREEN_WIDTH,
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    justifyContent: 'flex-start',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  avatarPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    fontSize: 18,
    fontWeight: '600',
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
  },
  postCard: {
    width: '100%',
    height: SCREEN_HEIGHT * 0.55,
    borderRadius: 20,
    overflow: 'hidden',
  },
  postImage: {
    width: '100%',
    height: '100%',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
});
