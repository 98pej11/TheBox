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
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedPosts, setSelectedPosts] = useState<Set<number>>(new Set());
  const [selectionOrder, setSelectionOrder] = useState<number[]>([]); // 선택 순서 추적
  const navigation = useNavigation();

  // 헤더 버튼 설정
  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerButtons}>
          {!isSelectionMode ? (
            <TouchableOpacity
              style={styles.headerSelectButton}
              onPress={toggleSelectionMode}>
              <Text style={styles.headerButtonText}>선택</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.headerSelectAllButton}
              onPress={toggleSelectAll}>
              <Text style={styles.headerSelectAllText}>
                {selectedPosts.size === deletedPosts.length
                  ? '전체 해제'
                  : '전체 선택'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      ),
    });
  }, [isSelectionMode, selectedPosts.size, deletedPosts.length]);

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
    fetchDeletedPosts();
  }, []);

  // 선택 모드 토글
  const toggleSelectionMode = () => {
    setIsSelectionMode(!isSelectionMode);
    setSelectedPosts(new Set());
    setSelectionOrder([]);
  };

  // 전체 선택/해제
  const toggleSelectAll = () => {
    if (selectedPosts.size === deletedPosts.length) {
      // 전체 선택되어 있으면 전체 해제
      setSelectedPosts(new Set());
      setSelectionOrder([]);
    } else {
      // 전체 선택
      const allPostIds = new Set(deletedPosts.map(post => post.id));
      setSelectedPosts(allPostIds);
      setSelectionOrder(deletedPosts.map(post => post.id));
    }
  };

  // 게시물 선택/해제
  const togglePostSelection = (postId: number) => {
    const newSelected = new Set(selectedPosts);
    let newOrder = [...selectionOrder];

    if (newSelected.has(postId)) {
      newSelected.delete(postId);
      newOrder = newOrder.filter(id => id !== postId);
    } else {
      newSelected.add(postId);
      newOrder.push(postId);
    }

    setSelectedPosts(newSelected);
    setSelectionOrder(newOrder);
  };

  // 게시물 상세보기 또는 액션 모달 (선택 모드가 아닐 때)
  const handlePostPress = (item: Post) => {
    if (isSelectionMode) {
      togglePostSelection(item.id);
      return;
    }
    return;
  };

  // 선택된 게시물들 복구
  const handleBulkRestore = () => {
    if (selectedPosts.size === 0) {
      Alert.alert('알림', '복구할 게시물을 선택해주세요.');
      return;
    }

    Alert.alert(
      '게시물 복구',
      `선택된 ${selectedPosts.size}개의 게시물을 복구하시겠습니까?`,
      [
        {text: '취소', style: 'cancel'},
        {
          text: '복구',
          onPress: () => {
            // 복구 API 호출 로직
            console.log('선택된 게시물들 복구:', Array.from(selectedPosts));
            setSelectedPosts(new Set());
            setSelectionOrder([]);
            setIsSelectionMode(false);
          },
        },
      ],
    );
  };

  // 선택된 게시물들 영구 삭제
  const handleBulkPermanentDelete = () => {
    if (selectedPosts.size === 0) {
      Alert.alert('알림', '삭제할 게시물을 선택해주세요.');
      return;
    }

    Alert.alert(
      '영구 삭제',
      `선택된 ${selectedPosts.size}개의 게시물을 영구적으로 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.`,
      [
        {text: '취소', style: 'cancel'},
        {
          text: '삭제',
          style: 'destructive',
          onPress: () => {
            // 영구 삭제 API 호출 로직
            console.log(
              '선택된 게시물들 영구 삭제:',
              Array.from(selectedPosts),
            );
            setSelectedPosts(new Set());
            setSelectionOrder([]);
            setIsSelectionMode(false);
          },
        },
      ],
    );
  };

  // 게시물 복구 (단일)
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

  // 게시물 영구 삭제 (단일)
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
    const isSelected = selectedPosts.has(item.id);
    const selectionNumber = selectionOrder.indexOf(item.id) + 1; // 선택 순서 (1부터 시작)

    return (
      <TouchableOpacity
        style={[styles.gridItem, isSelected && styles.selectedGridItem]}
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

        {/* 선택 표시 */}
        {isSelectionMode && (
          <View style={styles.selectionOverlay}>
            <View
              style={[
                styles.selectionCircle,
                isSelected && styles.selectedCircle,
              ]}>
              {isSelected ? (
                <Text style={styles.selectionNumber}>{selectionNumber}</Text>
              ) : null}
            </View>
          </View>
        )}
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

      {/* 선택 모드일 때 하단 액션 바 */}
      {isSelectionMode && (
        <View style={styles.bottomActionBar}>
          <TouchableOpacity
            style={[styles.actionButton]}
            onPress={handleBulkRestore}>
            <Text style={styles.restoreButtonText}>복원</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton]}
            onPress={handleBulkPermanentDelete}>
            <Text style={styles.deleteButtonText}>삭제</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton]}
            onPress={toggleSelectionMode}>
            <Text style={styles.cancelButtonText}>취소</Text>
          </TouchableOpacity>
        </View>
      )}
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
  // 헤더 버튼 스타일들
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  headerSelectButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  headerButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#007AFF',
  },
  headerSelectAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  headerSelectAllText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#007AFF',
  },
  // 하단 액션 바 스타일들
  bottomActionBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 4,
    paddingVertical: 10,
    paddingBottom: 34, // SafeArea 고려
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restoreButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#34C759',
  },

  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF3B30',
  },

  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8E8E93',
  },
  // 기존 스타일들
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
    padding: 1,
  },
  gridItem: {
    width: (width - 4) / 3, // 정확한 3분할 계산
    aspectRatio: 1, // 정사각형
    margin: 0.5,
    position: 'relative',
    backgroundColor: '#f5f5f5',
    // borderRadius: 4,
    overflow: 'hidden',
  },
  selectedGridItem: {
    borderWidth: 2,
    borderColor: '#007AFF',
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
  selectionOverlay: {
    position: 'absolute',
    top: 4,
    right: 4,
    zIndex: 1,
  },
  selectionCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedCircle: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  selectionNumber: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'semibold',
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
