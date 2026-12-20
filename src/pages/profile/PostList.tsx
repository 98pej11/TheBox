import React, {useState, useCallback, useRef} from 'react';
import {observer} from 'mobx-react-lite';
import {View, TouchableOpacity, StyleSheet, FlatList, Image, useColorScheme, } from 'react-native';
import {Colors} from '@/styles/colors';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {getPost, getFriendPost} from '@/apis';
import MyPostIcon from '@/statics/icons/my_post.svg';
import MentionPostIcon from '@/statics/icons/mention_post.svg';
import {accountStore} from '@/stores/accountStore';
import {normalizeImageUrl} from '@/utils/dateUtils';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {SkeletonGrid} from '@/components/Skeleton';
import {EmptyState} from '@/components/EmptyState';
import CameraIcon from '@/statics/icons/Footer/camera.svg';
import RefreshIcon from '@/statics/icons/refresh.svg';
import {t} from '@/i18n';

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

  // 이미 목록이 있으면 다시 불러올 때 스피너로 덮지 않는다 (화면 복귀마다 깜빡이지 않도록)
  const loadedKeyRef = useRef<string | null>(null);

  // 게시물 상세에서 삭제하고 돌아오거나 휴지통에서 복원·새로 올린 뒤에도 반영되도록
  // 화면에 들어올 때마다 다시 불러온다
  useFocusEffect(
    useCallback(() => {
      if (!accountStore.isInitialized || !accountStore.accessToken) return;

      const key = `${type}:${activeTab}:${userId ?? ''}`;
      let cancelled = false;

      const fetchPosts = async () => {
        if (loadedKeyRef.current !== key) {
          setIsLoading(true);
        }
        setError(null);
        try {
          let results: Post[] = [];
          if (type === 'my') {
            const response = await getPost(activeTab);
            results = response.results || [];
          } else if (type === 'friend' && userId) {
            const response = await getFriendPost(userId);
            results = response.results || [];
          }
          if (!cancelled) {
            setPosts(results);
            loadedKeyRef.current = key;
          }
        } catch (err: any) {
          if (!cancelled) {
            setError('데이터를 불러오는 중 오류가 발생했습니다.');
            setPosts([]);
          }
        } finally {
          if (!cancelled) {
            setIsLoading(false);
          }
        }
      };

      fetchPosts();
      return () => {
        cancelled = true;
      };
      // isInitialized는 observable이라 린트는 불필요하다고 하지만, 초기화가 끝난 뒤 다시 불러오는 조건이다
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [type, activeTab, userId, accountStore.isInitialized]),
  );

  const handleTabPress = (tab: string) => {
    setActiveTab(tab);
  };

  const handlePostPress = (post: Post) => {
    navigation.navigate('PostDetail', {
      postId: post.id,
    });
  };

  // 사진 없는 게시물이 섞이면 칸이 비어 그리드가 어긋나므로 미리 걸러낸다
  const gridPosts = posts.filter(post => post.content?.contentUrl);

  const renderItem = ({item}: {item: Post}) => (
    <TouchableOpacity
      style={styles.imageContainer}
      onPress={() => handlePostPress(item)}
      activeOpacity={0.8}>
      <Image
        source={{uri: normalizeImageUrl(item.content!.contentUrl)}}
        style={[
          styles.image,
          {borderColor: theme.border, backgroundColor: theme.inputBackground},
        ]}
        resizeMode="cover"
      />
    </TouchableOpacity>
  );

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
          <SkeletonGrid count={9} />
        ) : error ? (
          <EmptyState icon={RefreshIcon} title={t('게시물을 불러오지 못했어요')} description={t('잠시 후 다시 들어와 주세요.')} />
        ) : gridPosts.length === 0 ? (
          type === 'friend' ? (
            <EmptyState icon={CameraIcon} title={t('아직 올린 게시물이 없어요')} />
          ) : activeTab === 'mentioned' ? (
            <EmptyState icon={MentionPostIcon} title={t('나를 태그한 게시물이 없어요')} description={t('친구가 게시물에 나를 태그하면 여기에 모여요.')} />
          ) : (
            <EmptyState
              icon={CameraIcon}
              title={t('첫 게시물을 올려 보세요')}
              description={t('오늘 있었던 일을 사진 한 장으로 남겨 봐요.')}
              actionLabel={t('사진 찍기')}
              onAction={() => navigation.navigate('CameraScreen')}
            />
          )
        ) : (
          <FlatList
            data={gridPosts}
            renderItem={renderItem}
            keyExtractor={item => item.id.toString()}
            numColumns={3}
            contentContainerStyle={styles.grid}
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
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
  },
  content: {
    flex: 1,
  },
  grid: {
    padding: 2,
  },
  // 칸 너비를 1/3로 고정해, 마지막 줄에 1~2개만 있어도 늘어나지 않게 한다
  imageContainer: {
    width: '33.333%',
    aspectRatio: 1,
    padding: 2,
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
    // 흰 사진도 배경과 구분되도록 가는 테두리를 둔다
    borderWidth: StyleSheet.hairlineWidth,
  },
});
