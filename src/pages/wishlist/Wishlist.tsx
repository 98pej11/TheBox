import React, {useCallback, useRef, useState} from 'react';
import {View, TextInput, TouchableOpacity, TouchableWithoutFeedback, FlatList, Modal, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import * as Location from 'expo-location';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {Colors, StaticColors} from '@/styles/colors';
import Footer from '@/components/Footer';
import {
  getWishlist,
  postWishlistCreate,
  deleteWishlist,
  WishlistItem,
} from '@/apis';
import {StyleSheet} from 'react-native';
import {Button} from '@/components/Button';
import {Card} from '@/components/Card';
import {alertLocationPermission, getAddressName} from '@/utils/locationUtils';
import {showToast} from '@/stores/toastStore';
import {SkeletonCards} from '@/components/Skeleton';
import {EmptyState} from '@/components/EmptyState';
import LocationIcon from '@/statics/icons/NewPost/location.svg';
import {t} from '@/i18n';

interface NewLocation {
  locationName: string;
  latitude: number;
  longitude: number;
}

const Wishlist = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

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

  const [refreshing, setRefreshing] = useState(false);
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchItems();
    setRefreshing(false);
  };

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
      if (status !== 'granted') {
        alertLocationPermission();
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const {latitude, longitude} = location.coords;
      const locationName = await getAddressName(latitude, longitude);

      setNewLocation({locationName, latitude, longitude});
    } catch {
      showToast(t('위치를 가져오지 못했습니다'));
    } finally {
      setIsLocating(false);
    }
  };

  const handleSave = async () => {
    const text = newText.trim();
    if (!text) {
      showToast(t('가고 싶은 곳/하고 싶은 것을 입력해주세요'));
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
      showToast(serverMessage || t('저장하지 못했어요. 다시 시도해 주세요.'));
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
    Alert.alert(t('위시리스트 삭제'), t('완료 없이 포기하고 삭제할까요?'), [
      {text: t('취소'), style: 'cancel'},
      {
        text: t('삭제'),
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteWishlist(target.id);
            setItems(prev => prev.filter(i => i.id !== target.id));
          } catch {
            showToast(t('삭제하지 못했습니다'));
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
        <SkeletonCards />
      ) : (
        <FlatList
          data={items}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={[styles.list, items.length === 0 && styles.emptyList]}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={
            <EmptyState
              icon={LocationIcon}
              title={t('가고 싶은 곳을 담아 보세요')}
              description={t('다녀와서 사진을 올리면 위시리스트가 완료돼요.')}
              actionLabel={t('위시리스트 추가')}
              onAction={openAddModal}
            />
          }
          renderItem={({item}) => (
            <TouchableOpacity
              style={styles.itemWrapper}
              onPress={() => setActionItem(item)}>
              <Card>
                <AppText style={[styles.itemText, {color: theme.text}]}>
                  {item.text}
                </AppText>
                {item.locationName ? (
                  <AppText
                    style={[styles.itemSub, {color: theme.textSecondary}]}>
                    {item.locationName}
                  </AppText>
                ) : null}
                {item.link ? (
                  <AppText
                    style={[styles.itemSub, {color: theme.textSecondary}]}
                    numberOfLines={1}>
                    {item.link}
                  </AppText>
                ) : null}
              </Card>
            </TouchableOpacity>
          )}
        />
      )}

      <TouchableOpacity
        style={[styles.addButton, {backgroundColor: theme.brand}]}
        onPress={openAddModal}
        activeOpacity={0.8}>
        <AppText style={[styles.addButtonText, {color: theme.onBrand}]}>
          {t('+ 추가하기')}
        </AppText>
      </TouchableOpacity>

      {/* 추가 모달 */}
      <Modal
        transparent
        visible={addModalVisible}
        onRequestClose={closeAddModal}
        animationType="slide">
        {/* 키보드가 올라오면 바텀시트를 키보드 위로 밀어 입력창이 가려지지 않게 한다 */}
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <TouchableWithoutFeedback onPress={closeAddModal}>
            <View style={{flex: 1}} />
          </TouchableWithoutFeedback>
          <View
            style={[
              styles.sheet,
              {backgroundColor: theme.surface},
            ]}>
            <View style={styles.handleBar}>
              <View
                style={[
                  styles.handle,
                  {backgroundColor: theme.borderStrong},
                ]}
              />
            </View>
            <AppText style={[styles.sheetTitle, {color: theme.text}]}>
              {t('새 위시')}
            </AppText>

            <AppText style={[styles.fieldLabel, {color: theme.textSecondary}]}>
              {t('가고 싶은 곳/하고 싶은 것')}
            </AppText>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.inputBackground,
                  color: theme.text,
                },
              ]}
              placeholder={t('예: 그 피자집 가보기')}
              placeholderTextColor={theme.textSecondary}
              value={newText}
              onChangeText={setNewText}
              maxLength={100}
            />

            <AppText
              style={[
                styles.fieldLabel,
                {color: theme.textSecondary, marginTop: 14},
              ]}>
              {t('링크 (선택)')}
            </AppText>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.inputBackground,
                  color: theme.text,
                },
              ]}
              placeholder={t('URL 붙여넣기')}
              placeholderTextColor={theme.textSecondary}
              value={newLink}
              onChangeText={setNewLink}
              autoCapitalize="none"
            />

            <AppText
              style={[
                styles.fieldLabel,
                {color: theme.textSecondary, marginTop: 14},
              ]}>
              {t('장소 (선택)')}
            </AppText>
            {newLocation ? (
              <View
                style={[
                  styles.locationChip,
                  {backgroundColor: theme.inputBackground},
                ]}>
                <AppText
                  style={[styles.locationChipText, {color: theme.text}]}>
                  {newLocation.locationName}
                </AppText>
                <TouchableOpacity onPress={() => setNewLocation(null)}>
                  <AppText style={{color: theme.textSecondary, fontSize: 12}}>
                    {t('지우기')}
                  </AppText>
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
                  <AppText style={{color: theme.textSecondary, fontSize: 13}}>
                    {t('현재 위치 추가')}
                  </AppText>
                )}
              </TouchableOpacity>
            )}

            <Button
              variant="primary"
              style={[styles.saveButton, isSaving && {opacity: 0.6}]}
              onPress={handleSave}
              disabled={isSaving}>
              {isSaving ? t('저장 중...') : t('저장')}
            </Button>
          </View>
        </KeyboardAvoidingView>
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
              {backgroundColor: theme.surface},
            ]}>
            <View style={styles.handleBar}>
              <View
                style={[
                  styles.handle,
                  {backgroundColor: theme.borderStrong},
                ]}
              />
            </View>
            <AppText style={[styles.sheetTitle, {color: theme.text}]}>
              {actionItem?.text}
            </AppText>
            <Button
              variant="primary"
              style={styles.captureButton}
              onPress={handleCapture}>
              {t('📷 지금 바로 찍기')}
            </Button>
            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
              <AppText style={[styles.deleteButtonText, {color: theme.textSecondary}]}>
                {t('삭제(완료 없이 포기)')}
              </AppText>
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
  emptyList: {
    flexGrow: 1,
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 100,
  },
  itemWrapper: {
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
    fontSize: 14,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: StaticColors.scrim,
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
    // 기본 폰트에 한글 글리프가 빠져 □로 보이는 기기가 있어 앱 한글 폰트를 명시한다
    fontFamily: 'NotoSansKR_400Regular',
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
  },
  captureButton: {
    marginBottom: 10,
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
