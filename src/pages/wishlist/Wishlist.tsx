import React, {useCallback, useRef, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  FlatList,
  Modal,
  Alert,
  ActivityIndicator,
  useColorScheme,
} from 'react-native';
import * as Location from 'expo-location';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {Colors} from '@/styles/colors';
import Footer from '@/components/Footer';
import {
  getWishlist,
  postWishlistCreate,
  deleteWishlist,
  WishlistItem,
} from '@/apis';
import {StyleSheet} from 'react-native';

interface NewLocation {
  locationName: string;
  latitude: number;
  longitude: number;
}

const Wishlist = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const isDark = colorScheme === 'dark';

  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const hasLoadedRef = useRef(false);

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newText, setNewText] = useState('');
  const [newLink, setNewLink] = useState('');
  const [newLocation, setNewLocation] = useState<NewLocation | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [actionItem, setActionItem] = useState<WishlistItem | null>(null);

  // 완료는 이 화면이 아니라 NewPost(사진 게시)에서 일어난다.
  // 마운트 때 한 번만 부르면 완료된 항목이 목록에 그대로 남으므로
  // 화면에 다시 들어올 때마다 갱신한다.
  const fetchItems = useCallback(async () => {
    // 첫 진입에만 스피너 — 재진입 때는 깜빡임 없이 조용히 갱신한다
    if (!hasLoadedRef.current) {
      setIsLoading(true);
    }
    try {
      const data = await getWishlist();
      setItems(data || []);
    } catch {
      setItems([]);
    } finally {
      hasLoadedRef.current = true;
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchItems();
    }, [fetchItems]),
  );

  const openAddModal = () => {
    setNewText('');
    setNewLink('');
    setNewLocation(null);
    setAddModalVisible(true);
  };

  const closeAddModal = () => setAddModalVisible(false);

  const addCurrentLocation = async () => {
    setIsLocating(true);
    try {
      const {status} = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const {latitude, longitude} = location.coords;
      const reverseGeocode = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });
      const addr = reverseGeocode[0];
      const locationName =
        [addr?.district, addr?.street, addr?.name].filter(Boolean).join(' ') ||
        '현재 위치';

      setNewLocation({locationName, latitude, longitude});
    } catch {
      Alert.alert('위치를 가져오지 못했습니다');
    } finally {
      setIsLocating(false);
    }
  };

  const handleSave = async () => {
    const text = newText.trim();
    if (!text) {
      Alert.alert('가고 싶은 곳/하고 싶은 것을 입력해주세요');
      return;
    }
    setIsSaving(true);
    try {
      const created = await postWishlistCreate({
        text,
        link: newLink.trim() || undefined,
        locationName: newLocation?.locationName,
        latitude: newLocation?.latitude,
        longitude: newLocation?.longitude,
      });
      setItems(prev => [created, ...prev]);
      setAddModalVisible(false);
    } catch (error: any) {
      const serverMessage = error?.response?.data?.error;
      Alert.alert('저장하지 못했습니다', serverMessage || '다시 시도해주세요');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCapture = () => {
    if (!actionItem) return;
    const wishlistItemId = actionItem.id;
    setActionItem(null);
    navigation.navigate('CameraScreen', {wishlistItemId});
  };

  const handleDelete = () => {
    if (!actionItem) return;
    const target = actionItem;
    Alert.alert('위시리스트 삭제', '완료 없이 포기하고 삭제할까요?', [
      {text: '취소', style: 'cancel'},
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteWishlist(target.id);
            setItems(prev => prev.filter(i => i.id !== target.id));
          } catch {
            Alert.alert('삭제하지 못했습니다');
          } finally {
            setActionItem(null);
          }
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      {isLoading ? (
        <ActivityIndicator
          size="small"
          color={theme.text}
          style={styles.loading}
        />
      ) : (
        <FlatList
          data={items}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={[styles.emptyText, {color: theme.textSecondary}]}>
              아직 위시리스트가 없습니다.
            </Text>
          }
          renderItem={({item}) => (
            <TouchableOpacity
              style={[styles.item, {borderColor: theme.border}]}
              onPress={() => setActionItem(item)}>
              <Text style={[styles.itemText, {color: theme.text}]}>
                {item.text}
              </Text>
              {item.locationName ? (
                <Text
                  style={[styles.itemSub, {color: theme.textSecondary}]}>
                  {item.locationName}
                </Text>
              ) : null}
              {item.link ? (
                <Text
                  style={[styles.itemSub, {color: theme.textSecondary}]}
                  numberOfLines={1}>
                  {item.link}
                </Text>
              ) : null}
            </TouchableOpacity>
          )}
        />
      )}

      <TouchableOpacity
        style={[styles.addButton, {backgroundColor: theme.brand}]}
        onPress={openAddModal}
        activeOpacity={0.8}>
        <Text style={[styles.addButtonText, {color: theme.onBrand}]}>
          + 추가하기
        </Text>
      </TouchableOpacity>

      {/* 추가 모달 */}
      <Modal
        transparent
        visible={addModalVisible}
        onRequestClose={closeAddModal}
        animationType="slide">
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={closeAddModal}>
            <View style={{flex: 1}} />
          </TouchableWithoutFeedback>
          <View
            style={[
              styles.sheet,
              {backgroundColor: isDark ? '#1C1C1E' : '#fff'},
            ]}>
            <View style={styles.handleBar}>
              <View
                style={[
                  styles.handle,
                  {backgroundColor: isDark ? '#555' : '#D1D1D6'},
                ]}
              />
            </View>
            <Text style={[styles.sheetTitle, {color: theme.text}]}>
              새 위시
            </Text>

            <Text style={[styles.fieldLabel, {color: theme.textSecondary}]}>
              가고 싶은 곳/하고 싶은 것
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? '#262626' : '#F2F2F7',
                  color: theme.text,
                },
              ]}
              placeholder="예: 그 피자집 가보기"
              placeholderTextColor={theme.textSecondary}
              value={newText}
              onChangeText={setNewText}
              maxLength={100}
            />

            <Text
              style={[
                styles.fieldLabel,
                {color: theme.textSecondary, marginTop: 14},
              ]}>
              링크 (선택)
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? '#262626' : '#F2F2F7',
                  color: theme.text,
                },
              ]}
              placeholder="URL 붙여넣기"
              placeholderTextColor={theme.textSecondary}
              value={newLink}
              onChangeText={setNewLink}
              autoCapitalize="none"
            />

            <Text
              style={[
                styles.fieldLabel,
                {color: theme.textSecondary, marginTop: 14},
              ]}>
              장소 (선택)
            </Text>
            {newLocation ? (
              <View
                style={[
                  styles.locationChip,
                  {backgroundColor: isDark ? '#262626' : '#F2F2F7'},
                ]}>
                <Text
                  style={[styles.locationChipText, {color: theme.text}]}>
                  {newLocation.locationName}
                </Text>
                <TouchableOpacity onPress={() => setNewLocation(null)}>
                  <Text style={{color: theme.textSecondary, fontSize: 12}}>
                    지우기
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={[
                  styles.locationButton,
                  {borderColor: theme.border},
                ]}
                onPress={addCurrentLocation}
                disabled={isLocating}>
                {isLocating ? (
                  <ActivityIndicator size="small" color={theme.text} />
                ) : (
                  <Text style={{color: theme.textSecondary, fontSize: 13}}>
                    현재 위치 추가
                  </Text>
                )}
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[
                styles.saveButton,
                {backgroundColor: theme.brand},
                isSaving && {opacity: 0.6},
              ]}
              onPress={handleSave}
              disabled={isSaving}>
              <Text style={[styles.saveButtonText, {color: theme.onBrand}]}>
                {isSaving ? '저장 중...' : '저장'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* 항목 액션 모달 */}
      <Modal
        transparent
        visible={!!actionItem}
        onRequestClose={() => setActionItem(null)}
        animationType="slide">
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={() => setActionItem(null)}>
            <View style={{flex: 1}} />
          </TouchableWithoutFeedback>
          <View
            style={[
              styles.sheet,
              {backgroundColor: isDark ? '#1C1C1E' : '#fff'},
            ]}>
            <View style={styles.handleBar}>
              <View
                style={[
                  styles.handle,
                  {backgroundColor: isDark ? '#555' : '#D1D1D6'},
                ]}
              />
            </View>
            <Text style={[styles.sheetTitle, {color: theme.text}]}>
              {actionItem?.text}
            </Text>
            <TouchableOpacity
              style={[styles.captureButton, {backgroundColor: theme.brand}]}
              onPress={handleCapture}>
              <Text style={[styles.captureButtonText, {color: theme.onBrand}]}>
                📷 지금 바로 찍기
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
              <Text style={[styles.deleteButtonText, {color: theme.textSecondary}]}>
                삭제(완료 없이 포기)
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Footer />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loading: {
    marginTop: 40,
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 100,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 40,
  },
  item: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  itemText: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 3,
  },
  itemSub: {
    fontSize: 12,
  },
  addButton: {
    position: 'absolute',
    right: 20,
    bottom: 96,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingBottom: 34,
  },
  handleBar: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 4,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '700',
    paddingTop: 8,
    paddingBottom: 16,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    height: 44,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 14,
  },
  locationButton: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 44,
    borderRadius: 10,
    paddingHorizontal: 14,
  },
  locationChipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  saveButton: {
    marginTop: 20,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  captureButton: {
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  captureButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  deleteButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  deleteButtonText: {
    fontSize: 13,
  },
});

export default Wishlist;
