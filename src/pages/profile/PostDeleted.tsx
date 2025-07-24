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
import {Post, PostsResponse} from '@/types/postTypes';
import {getPostDeleted} from '@/apis/getPostDeleted';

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

  // 게시물 상세보기 또는 액션 모달
  const handlePostPress = (item: Post) => {
    Alert.alert('삭제된 게시물', '이 게시물에 대해 어떤 작업을 하시겠습니까?', [
      {text: '취소', style: 'cancel'},
      {
        text: '복구',
        onPress: () => handleRestorePost(item.id),
      },
      {
        text: '영구 삭제',
        style: 'destructive',
        onPress: () => handlePermanentDelete(item.id),
      },
    ]);
  };

  // 게시물 복구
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

  // 게시물 영구 삭제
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

  // 그리드 아이템 렌더링
  const renderGridItem = ({item}: {item: Post}) => {
    // 이미지가 있는 경우 이미지 표시, 없으면 텍스트 미리보기
    const hasImage = item.content?.contentUrl;

    return (
      <TouchableOpacity
        style={styles.gridItem}
        onPress={() => handlePostPress(item)}
        activeOpacity={0.8}>
        {hasImage ? (
          <Image
            source={{uri: item.content.contentUrl}}
            style={styles.gridImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.textPreview}>
            <Text style={styles.textPreviewContent} numberOfLines={4}>
              {item.text || '내용 없음'}
            </Text>
          </View>
        )}

        {/* 삭제됨 표시 오버레이 */}
        <View style={styles.deletedOverlay}>
          <Text style={styles.deletedText}>삭제됨</Text>
        </View>

        {/* 사용자 정보 */}
        <View style={styles.userBadge}>
          <Text style={styles.userBadgeText}>
            {item.userId.toString().charAt(0)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>삭제된 게시물이 없습니다.</Text>
    </View>
  );

  const renderFooter = () => {
    if (!isLoadingMore) return null;
    return (
      <View style={styles.loadMoreContainer}>
        <ActivityIndicator size="small" color="#666" />
      </View>
    );
  };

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
        data={deletedPosts || []}
        renderItem={renderGridItem}
        keyExtractor={item => item?.id?.toString() || Math.random().toString()}
        numColumns={3} // 3열 그리드
        refreshing={refreshing}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyList}
        ListFooterComponent={renderFooter}
        contentContainerStyle={
          (deletedPosts?.length || 0) === 0
            ? styles.emptyList
            : styles.gridContainer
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
  gridContainer: {
    padding: 2,
  },
  gridItem: {
    flex: 1,
    aspectRatio: 1, // 정사각형
    margin: 1,
    position: 'relative',
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    overflow: 'hidden',
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  textPreview: {
    width: '100%',
    height: '100%',
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
  },
  textPreviewContent: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    lineHeight: 16,
  },
  deletedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deletedText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    backgroundColor: 'rgba(255, 0, 0, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  userBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#666',
  },
  loadMoreContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});

export default PostDeleted;
