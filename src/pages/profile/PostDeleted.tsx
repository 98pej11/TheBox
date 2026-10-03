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
  useColorScheme,
} from 'react-native';
import {Colors} from '@/styles/colors';
import {useNavigation} from '@react-navigation/native';
import {Post, PostsResponse} from '@/types/postTypes';
import {getPostDeleted, patchPostRestore, deleteHardPost} from '@/apis';
import {normalizeImageUrl} from '@/utils/dateUtils';

const {width} = Dimensions.get('window');

const PostDeleted = () => {
  const [deletedPosts, setDeletedPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [nextUrl, setNextUrl] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedPosts, setSelectedPosts] = useState<number[]>([]);
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  // 헤더 버튼 설정
  useEffect(() => {
    navigation.setOptions({
      headerStyle: {
        backgroundColor: colorScheme === 'dark' ? '#000000' : '#ffffff',
      },
      headerTintColor: colorScheme === 'dark' ? '#ffffff' : '#000000',
      headerRight: () => (
        <View style={styles.headerButtons}>
          {!isSelectionMode ? (
            <TouchableOpacity
              style={styles.headerSelectButton}
              onPress={toggleSelectionMode}>
              <Text style={[styles.headerButtonText, {color: theme.brand}]}>선택</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.headerSelectAllButton}
              onPress={toggleSelectAll}>
              <Text style={[styles.headerSelectAllText, {color: theme.brand}]}>
                {selectedPosts.length === deletedPosts.length
                  ? '전체 해제'
                  : '전체 선택'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      ),
    });
  }, [isSelectionMode, selectedPosts.length, deletedPosts.length, colorScheme]);

  useEffect(() => {
    fetchDeletedPosts();
  }, []);

  const fetchDeletedPosts = async () => {
    try {
      const response: PostsResponse = await getPostDeleted();
      const posts = Array.isArray(response?.results) ? response.results : [];
      setDeletedPosts(posts);
      setIsLoading(false);
      setNextUrl(response?.next || null);
    } catch (error) {
      console.error('삭제된 게시물 불러오기 실패:', error);
      Alert.alert('오류', '삭제된 게시물을 불러오는데 실패했습니다.');
      setDeletedPosts([]);
      setIsLoading(false);
    }
  };

  const fetchMoreDeletedPosts = async () => {
    if (!nextUrl || isLoadingMore) return;

    setIsLoadingMore(true);
    try {
      const response: PostsResponse = await getPostDeleted(nextUrl);
      const posts = Array.isArray(response?.results) ? response.results : [];
      setDeletedPosts(prev => [...prev, ...posts]);
      setNextUrl(response?.next || null);
    } catch (error) {
      console.error('삭제된 게시물 추가 불러오기 실패:', error);
    } finally {
      setIsLoadingMore(false);
    }
  };

  /** 무한스크롤 */
  const loadMore = () => {
    if (nextUrl && !isLoadingMore) {
      fetchMoreDeletedPosts();
    }
  };

  // 선택 모드 토글
  const toggleSelectionMode = () => {
    setIsSelectionMode(!isSelectionMode);
    setSelectedPosts([]);
  };

  // 전체 선택/해제
  const toggleSelectAll = () => {
    if (selectedPosts.length === deletedPosts.length) {
      // 전체 선택되어 있으면 전체 해제
      setSelectedPosts([]);
    } else {
      // 전체 선택
      const allPostIds = deletedPosts.map(post => post.id);
      setSelectedPosts(allPostIds);
    }
  };

  // 게시물 선택/해제
  const togglePostSelection = (postId: number) => {
    if (selectedPosts.includes(postId)) {
      // 이미 선택된 경우 제거
      setSelectedPosts(selectedPosts.filter(id => id !== postId));
    } else {
      // 선택되지 않은 경우 추가
      setSelectedPosts([...selectedPosts, postId]);
    }
  };

  const handlePostPress = (item: Post) => {
    if (isSelectionMode) {
      togglePostSelection(item.id);
    }
  };

  // 선택된 게시물들 복구
  const handleBulkRestore = () => {
    if (selectedPosts.length === 0) {
      Alert.alert('알림', '복구할 게시물을 선택해주세요.');
      return;
    }

    Alert.alert(
      '게시물 복구',
      `선택된 ${selectedPosts.length}개의 게시물을 복구하시겠습니까?`,
      [
        {text: '취소', style: 'cancel'},
        {
          text: '복구',
          onPress: async () => {
            try {
              await patchPostRestore(selectedPosts);

              Alert.alert('성공', '게시물이 복구되었습니다.');
              setSelectedPosts([]);
              setIsSelectionMode(false);
              fetchDeletedPosts();
            } catch (error) {
              console.error('복구 실패:', error);
              Alert.alert('오류', '게시물 복구에 실패했습니다.');
            }
          },
        },
      ],
    );
  };

  // 선택된 게시물들 영구 삭제
  const handleBulkPermanentDelete = () => {
    if (selectedPosts.length === 0) {
      Alert.alert('알림', '삭제할 게시물을 선택해주세요.');
      return;
    }

    Alert.alert(
      '영구 삭제',
      `선택된 ${selectedPosts.length}개의 게시물을 영구적으로 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.`,
      [
        {text: '취소', style: 'cancel'},
        {
          text: '삭제',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteHardPost(selectedPosts);

              Alert.alert('성공', '게시물이 영구 삭제되었습니다.');
              setSelectedPosts([]);
              setIsSelectionMode(false);
              fetchDeletedPosts();
            } catch (error) {
              console.error('삭제 실패:', error);
              Alert.alert('오류', '게시물 삭제에 실패했습니다.');
            }
          },
        },
      ],
    );
  };

  const renderGridItem = ({item}: {item: Post}) => {
    const hasImage = item.content?.contentUrl;
    const isSelected = selectedPosts.includes(item.id);
    const selectionNumber = isSelected ? selectedPosts.indexOf(item.id) + 1 : 0;

    return (
      <TouchableOpacity
        style={[styles.gridItem, {backgroundColor: colorScheme === 'dark' ? '#262626' : '#f5f5f5'}, isSelected && [styles.selectedGridItem, {borderColor: theme.brand}]]}
        onPress={() => handlePostPress(item)}
        activeOpacity={0.8}>
        {hasImage ? (
          <Image
            source={{uri: normalizeImageUrl(item.content.contentUrl)}}
            style={styles.gridImage}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.textPreview, {backgroundColor: colorScheme === 'dark' ? '#1a1a1a' : '#f9f9f9'}]}>
            <Text style={[styles.textPreviewContent, {color: theme.textSecondary}]} numberOfLines={4}>
              {item.text || '내용 없음'}
            </Text>
          </View>
        )}

        {isSelectionMode && (
          <View style={styles.selectionOverlay}>
            <View
              style={[
                styles.selectionCircle,
                isSelected && {
                  backgroundColor: theme.brand,
                  borderColor: theme.brand,
                },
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
      <Text style={[styles.emptyText, {color: theme.textSecondary}]}>삭제된 게시물이 없습니다.</Text>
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
      <View style={[styles.loadingContainer, {backgroundColor: theme.background}]}>
        <ActivityIndicator size="large" color={theme.text} />
        <Text style={[styles.loadingText, {color: theme.textSecondary}]}>삭제된 게시물을 불러오는 중...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      <SafeAreaView style={[styles.safeArea, {backgroundColor: theme.background}]} />

      <FlatList
        data={deletedPosts || []}
        renderItem={renderGridItem}
        keyExtractor={(item, index) => item?.id?.toString() || `deleted-${index}`}
        numColumns={3}
        refreshing={refreshing}
        onEndReached={loadMore}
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

      {isSelectionMode && (
        <View style={[styles.bottomActionBar, {backgroundColor: theme.background, borderTopColor: theme.border}]}>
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
  },
  headerSelectAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  headerSelectAllText: {
    fontSize: 16,
    fontWeight: '500',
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
  },
  selectionNumber: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  loadMoreContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});

export default PostDeleted;
