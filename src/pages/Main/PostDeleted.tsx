import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  Dimensions,
  Alert,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Post, PostsResponse} from '../../types/postTypes';
import {getPostDeleted} from '../../apis/getPostDeleted';

const {width} = Dimensions.get('window');

const PostDeleted = () => {
  const [deletedPosts, setDeletedPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [nextUrl, setNextUrl] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const navigation = useNavigation();

  // 삭제된 게시물 불러오기
  const fetchDeletedPosts = async () => {
    try {
      const response: PostsResponse = await getPostDeleted();

      // response.results가 배열인지 확인
      const posts = Array.isArray(response?.results) ? response.results : [];
      console.log(response.results);
      setDeletedPosts(posts);
      setIsLoading(false);
      console.log(deletedPosts);
      setNextUrl(response?.next || null);
    } catch (error) {
      console.error('삭제된 게시물 불러오기 실패:', error);
      Alert.alert('오류', '삭제된 게시물을 불러오는데 실패했습니다.');
      setDeletedPosts([]);
    }
  };

  useEffect(() => {
    console.log('들어옴');
    fetchDeletedPosts();
  }, []);

  // 게시물 복구 (필요시 구현)
  const handleRestorePost = (postId: number) => {
    Alert.alert('게시물 복구', '이 게시물을 복구하시겠습니까?', [
      {text: '취소', style: 'cancel'},
      {
        text: '복구',
        onPress: () => {
          // 복구 API 호출 로직
          console.log('게시물 복구:', postId);
        },
      },
    ]);
  };

  // 게시물 영구 삭제 (필요시 구현)
  const handlePermanentDelete = (postId: number) => {
    Alert.alert(
      '영구 삭제',
      '이 게시물을 영구적으로 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.',
      [
        {text: '취소', style: 'cancel'},
        {
          text: '삭제',
          style: 'destructive',
          onPress: () => {
            // 영구 삭제 API 호출 로직
            console.log('게시물 영구 삭제:', postId);
          },
        },
      ],
    );
  };

  const renderDeletedPost = ({item}: {item: Post}) => (
    <View style={styles.postContainer}>
      <View style={styles.postHeader}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {item.userId.toString().charAt(0)}
            </Text>
          </View>
          <View style={styles.userDetails}>
            <Text style={styles.username}>{item.userId}</Text>
            <Text style={styles.postMeta}>
              {item.content?.date} {'>'} {item.content?.time} {'>'}{' '}
              {item.categories?.join(', ')}
            </Text>
          </View>
        </View>
      </View>

      {item.text && <Text style={styles.postText}>{item.text}</Text>}

      {item.content?.contentUrl && (
        <View style={styles.contentContainer}>
          <Image
            source={{uri: item.content.contentUrl}}
            style={styles.contentImage}
            resizeMode="cover"
          />
        </View>
      )}

      {item.location?.locationName && (
        <Text style={styles.location}>📍 {item.location.locationName}</Text>
      )}

      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={[styles.actionButton, styles.restoreButton]}
          onPress={() => handleRestorePost(item.id)}>
          <Text style={styles.restoreButtonText}>복구</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handlePermanentDelete(item.id)}>
          <Text style={styles.deleteButtonText}>영구 삭제</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>삭제된 게시물이 없습니다.</Text>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#000" />
        <Text style={styles.loadingText}>삭제된 게시물을 불러오는 중...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} />

      <FlatList
        data={deletedPosts || []} // 안전한 배열 보장
        renderItem={renderDeletedPost}
        keyExtractor={item => item?.id?.toString() || Math.random().toString()}
        refreshing={refreshing}
        // onRefresh={onRefresh}
        // onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyList}
        ListFooterComponent={() =>
          isLoadingMore ? (
            <View style={styles.loadMoreContainer}>
              <ActivityIndicator size="small" color="#666" />
            </View>
          ) : null
        }
        contentContainerStyle={
          (deletedPosts?.length || 0) === 0 ? styles.emptyList : undefined
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  safeArea: {
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  placeholder: {
    width: 34, // backButton과 동일한 크기로 중앙 정렬
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  emptyList: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  postContainer: {
    backgroundColor: '#fff',
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E1E1E1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  userDetails: {
    flex: 1,
  },
  username: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  postMeta: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  postText: {
    fontSize: 14,
    color: '#000',
    marginBottom: 12,
    lineHeight: 20,
  },
  contentContainer: {
    marginBottom: 12,
  },
  contentImage: {
    width: width - 32,
    height: ((width - 32) * 4) / 3,
    borderRadius: 8,
  },
  location: {
    fontSize: 12,
    color: '#666',
    marginBottom: 12,
  },
  actionContainer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  restoreButton: {
    backgroundColor: '#4CAF50',
  },
  deleteButton: {
    backgroundColor: '#ff6b6b',
  },
  restoreButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  loadMoreContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});

export default PostDeleted;
