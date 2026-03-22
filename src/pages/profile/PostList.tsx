import React, {useState, useEffect} from 'react';
import {observer} from 'mobx-react-lite';
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  useColorScheme,
} from 'react-native';
import {Colors} from '@/styles/colors';
import {useNavigation} from '@react-navigation/native';
import {getPost} from '@/apis/getPost';
import {getFriendPost} from '@/apis/getFriendPost';
import MyPostIcon from '@/statics/icons/my_post.svg';
import MentionPostIcon from '@/statics/icons/mention_post.svg';
import {accountStore} from '@/stores/accountStore';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';

interface Post {
  id: number;
  text: string;
  content?: {
    contentType: string;
    contentUrl: string;
  };
}

interface PostListProps {
  type: 'my' | 'friend';
  userId?: number; // friend 타입일 때 필수
}

export default observer(function PostList({type, userId}: PostListProps) {
  const [activeTab, setActiveTab] = useState('my_post');
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  useEffect(() => {
    if (!accountStore.accessToken) return;

    const fetchPosts = async () => {
      setIsLoading(true);
      setError(null);
      try {
        if (type === 'my') {
          const response = await getPost(activeTab);
          setPosts(response.results || []);
        } else if (type === 'friend' && userId) {
          const response = await getFriendPost(userId);
          setPosts(response.results || []);
        }
      } catch (err: any) {
        console.log('❌ [PostList] fetchPosts 실패:', err?.response?.status, err?.response?.data || err?.message);
        setError('데이터를 불러오는 중 오류가 발생했습니다.');
        setPosts([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPosts();
  }, [type, activeTab, userId, accountStore.accessToken]);

  const handleTabPress = (tab: string) => {
    setActiveTab(tab);
  };

  const handlePostPress = (post: Post) => {
    navigation.navigate('PostDetail', {
      postId: post.id,
    });
  };

  const renderItem = ({item}: {item: Post}) =>
    item.content?.contentUrl ? (
      <TouchableOpacity
        style={styles.imageContainer}
        onPress={() => handlePostPress(item)}
        activeOpacity={0.8}>
        <Image
          source={{uri: item.content.contentUrl}}
          style={styles.image}
          resizeMode="cover"
        />
      </TouchableOpacity>
    ) : null;

  return (
    <View style={styles.container}>
      {/* 탭 네비게이션: my 타입일 때만 표시 */}
      {type === 'my' && (
        <View style={[styles.tabContainer, {borderBottomColor: theme.border}]}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'my_post' && [styles.activeTab, {borderBottomColor: theme.text}]]}
            onPress={() => handleTabPress('my_post')}>
            <MyPostIcon width={20} height={20} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'mentioned' && [styles.activeTab, {borderBottomColor: theme.text}]]}
            onPress={() => handleTabPress('mentioned')}>
            <MentionPostIcon width={20} height={20} color={theme.text} />
          </TouchableOpacity>
        </View>
      )}

      {/* 포스트 목록 */}
      <View style={styles.content}>
        {isLoading ? (
          <ActivityIndicator size="large" color={theme.text} />
        ) : error ? (
          <Text style={styles.errorText}>오류 발생: {error}</Text>
        ) : posts.length === 0 ? (
          <Text style={[styles.emptyMessage, {color: theme.textSecondary}]}>게시물이 없습니다.</Text>
        ) : (
          <FlatList
            data={posts}
            renderItem={renderItem}
            keyExtractor={item => item.id.toString()}
            numColumns={3}
            ListEmptyComponent={
              <Text style={[styles.emptyMessage, {color: theme.textSecondary}]}>게시물이 없습니다.</Text>
            }
          />
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTab: {
    borderBottomWidth: 1,
    borderBottomColor: '#606060',
  },
  content: {
    flex: 1,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
  },
  emptyMessage: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
    color: '#666666',
  },
  imageContainer: {
    flex: 1,
    aspectRatio: 1,
    margin: 0.5,
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
