import React, {useState, useEffect, useMemo, useRef} from 'react';
import {StyleSheet, View, TouchableOpacity, ScrollView, Modal, Image, FlatList, ActivityIndicator, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import MapView, {Marker} from 'react-native-maps';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {Colors} from '@/styles/colors';
import {RootStackParamList} from '@/types/navigationTypes';
import {getPlaces, getPlacePosts} from '@/apis';
import type {PlacePin, PlacePost} from '@/apis';

// 사용자별 핀 색상 (파스텔)
const PIN_COLORS = [
  {bg: '#A8D8B9', text: '#2E5339'}, // 그린
  {bg: '#A8C8E8', text: '#28425E'}, // 블루
  {bg: '#C5B3E6', text: '#463263'}, // 퍼플
  {bg: '#F5D5A8', text: '#6B4E1E'}, // 오렌지
  {bg: '#F2B8C6', text: '#6E2B3D'}, // 핑크
  {bg: '#B8DEDE', text: '#2C5454'}, // 민트
];

const DEFAULT_REGION = {
  latitude: 37.5465,
  longitude: 126.9945,
  latitudeDelta: 0.18,
  longitudeDelta: 0.14,
};

const PlacesMap = () => {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const mapRef = useRef<MapView>(null);

  const [pins, setPins] = useState<PlacePin[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null); // null = 전체
  const [selectedPin, setSelectedPin] = useState<PlacePin | null>(null);
  const [placePosts, setPlacePosts] = useState<PlacePost[]>([]);
  const [postsLoading, setPostsLoading] = useState(false);

  useEffect(() => {
    const fetchPins = async () => {
      try {
        const response = await getPlaces();
        setPins(response);
      } catch {
        setPins([]);
      }
    };
    fetchPins();
  }, []);

  // 핀 목록에서 사용자 필터 목록 추출 (전체 + 핀이 있는 사용자)
  const users = useMemo(() => {
    const seen = new Map<number, {userId: number; firstName: string}>();
    for (const pin of pins) {
      if (!seen.has(pin.userId)) {
        seen.set(pin.userId, {userId: pin.userId, firstName: pin.firstName});
      }
    }
    return Array.from(seen.values());
  }, [pins]);

  // 사용자별 색상 매핑
  const colorByUserId = useMemo(() => {
    const map = new Map<number, (typeof PIN_COLORS)[number]>();
    users.forEach((user, index) => {
      map.set(user.userId, PIN_COLORS[index % PIN_COLORS.length]);
    });
    return map;
  }, [users]);

  const filteredPins = useMemo(
    () =>
      selectedUserId === null
        ? pins
        : pins.filter(pin => pin.userId === selectedUserId),
    [pins, selectedUserId],
  );

  // 필터 변경 시 핀들이 모두 보이도록 지도 이동
  useEffect(() => {
    if (filteredPins.length === 0) return;
    mapRef.current?.fitToCoordinates(
      filteredPins.map(pin => ({
        latitude: pin.latitude,
        longitude: pin.longitude,
      })),
      {
        edgePadding: {top: 80, right: 60, bottom: 80, left: 60},
        animated: true,
      },
    );
  }, [filteredPins]);

  const handlePinPress = async (pin: PlacePin) => {
    setSelectedPin(pin);
    setPostsLoading(true);
    try {
      const response = await getPlacePosts(pin.userId, pin.locationName);
      setPlacePosts(response);
    } catch {
      setPlacePosts([]);
    } finally {
      setPostsLoading(false);
    }
  };

  const closeSheet = () => {
    setSelectedPin(null);
    setPlacePosts([]);
  };

  const handlePostPress = (post: PlacePost) => {
    closeSheet();
    navigation.navigate('PostDetail', {postId: post.id});
  };

  const selectedPinColor = selectedPin
    ? colorByUserId.get(selectedPin.userId) ?? PIN_COLORS[0]
    : PIN_COLORS[0];

  return (
    <View style={styles.container}>
      {/* 타이틀 */}
      <AppText style={[styles.title, {color: theme.text}]}>함께 간 곳</AppText>

      {/* 사용자 필터 칩 */}
      <View style={styles.chipRowWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}>
          <TouchableOpacity
            style={[
              styles.chip,
              selectedUserId === null
                ? [styles.chipActive, {backgroundColor: theme.text}]
                : {backgroundColor: theme.inputBackground},
            ]}
            onPress={() => setSelectedUserId(null)}>
            <AppText
              style={[
                styles.chipText,
                selectedUserId === null
                  ? [styles.chipTextActive, {color: theme.background}]
                  : {color: theme.text},
              ]}>
              전체
            </AppText>
          </TouchableOpacity>
          {users.map(user => {
            const isActive = selectedUserId === user.userId;
            return (
              <TouchableOpacity
                key={user.userId}
                style={[
                  styles.chip,
                  isActive
                    ? [styles.chipActive, {backgroundColor: theme.text}]
                    : {backgroundColor: theme.inputBackground},
                ]}
                onPress={() => setSelectedUserId(user.userId)}>
                <AppText
                  style={[
                    styles.chipText,
                    isActive
                      ? [styles.chipTextActive, {color: theme.background}]
                      : {color: theme.text},
                  ]}>
                  {user.firstName}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* 지도 */}
      <View style={styles.mapWrapper}>
        <MapView ref={mapRef} style={styles.map} initialRegion={DEFAULT_REGION}>
          {filteredPins.map(pin => {
            const color = colorByUserId.get(pin.userId) ?? PIN_COLORS[0];
            return (
              <Marker
                key={`${pin.userId}-${pin.locationName}`}
                coordinate={{
                  latitude: pin.latitude,
                  longitude: pin.longitude,
                }}
                anchor={{x: 0.5, y: 1}}
                onPress={() => handlePinPress(pin)}>
                <View style={styles.pinContainer}>
                  <View style={[styles.pinPill, {backgroundColor: color.bg}]}>
                    <View
                      style={[
                        styles.pinInitial,
                        {backgroundColor: 'rgba(255,255,255,0.6)'},
                      ]}>
                      <AppText
                        style={[styles.pinInitialText, {color: color.text}]}>
                        {pin.firstName.charAt(0)}
                      </AppText>
                    </View>
                    <AppText style={[styles.pinName, {color: color.text}]}>
                      {pin.locationName}
                    </AppText>
                    <AppText style={[styles.pinCount, {color: color.text}]}>
                      ×{pin.visitCount}
                    </AppText>
                  </View>
                  <View style={[styles.pinTail, {borderTopColor: color.bg}]} />
                </View>
              </Marker>
            );
          })}
        </MapView>
      </View>

      {/* 장소별 게시물 바텀 시트 */}
      <Modal
        visible={selectedPin !== null}
        transparent
        animationType="slide"
        onRequestClose={closeSheet}>
        <TouchableOpacity
          style={styles.sheetOverlay}
          activeOpacity={1}
          onPress={closeSheet}>
          <TouchableOpacity
            activeOpacity={1}
            style={[
              styles.sheet,
              {backgroundColor: colorScheme === 'dark' ? '#1C1C1E' : '#fff'},
            ]}>
            <View
              style={[
                styles.sheetHandle,
                {backgroundColor: colorScheme === 'dark' ? '#555' : '#D1D1D6'},
              ]}
            />
            {selectedPin && (
              <View style={styles.sheetHeader}>
                <View
                  style={[
                    styles.sheetBadge,
                    {backgroundColor: selectedPinColor.bg},
                  ]}>
                  <AppText
                    style={[
                      styles.sheetBadgeText,
                      {color: selectedPinColor.text},
                    ]}>
                    {selectedPin.firstName.charAt(0)}
                  </AppText>
                </View>
                <View style={styles.sheetHeaderText}>
                  <AppText style={[styles.sheetTitle, {color: theme.text}]}>
                    {selectedPin.locationName}
                  </AppText>
                  <AppText
                    style={[
                      styles.sheetSubtitle,
                      {color: theme.textSecondary},
                    ]}>
                    {selectedPin.lastName}
                    {selectedPin.firstName} · {selectedPin.visitCount}번 방문
                  </AppText>
                </View>
              </View>
            )}
            {postsLoading ? (
              <ActivityIndicator style={styles.sheetLoading} />
            ) : (
              <FlatList
                data={placePosts}
                keyExtractor={item => String(item.id)}
                numColumns={3}
                columnWrapperStyle={styles.postRow}
                contentContainerStyle={styles.postList}
                ListEmptyComponent={
                  <AppText
                    style={[styles.emptyText, {color: theme.textSecondary}]}>
                    게시물이 없어요
                  </AppText>
                }
                renderItem={({item}) => (
                  <TouchableOpacity
                    style={styles.postItem}
                    onPress={() => handlePostPress(item)}>
                    <Image
                      source={{uri: item.contentUrl}}
                      style={[styles.postImage, {backgroundColor: theme.inputBackground}]}
                    />
                  </TouchableOpacity>
                )}
              />
            )}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginBottom: 80,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  chipRowWrapper: {
    marginTop: 14,
  },
  chipRow: {
    paddingHorizontal: 20,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipActive: {},
  chipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  chipTextActive: {
    fontWeight: '600',
  },
  mapWrapper: {
    flex: 1,
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 20,
    overflow: 'hidden',
  },
  map: {
    flex: 1,
  },
  pinContainer: {
    alignItems: 'center',
  },
  pinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  pinInitial: {
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pinInitialText: {
    fontSize: 10,
    fontWeight: '700',
  },
  pinName: {
    fontSize: 14,
    fontWeight: '700',
  },
  pinCount: {
    fontSize: 12,
    fontWeight: '500',
    fontStyle: 'italic',
  },
  pinTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -1,
  },
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 40,
    maxHeight: '60%',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 16,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  sheetBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheetBadgeText: {
    fontSize: 16,
    fontWeight: '700',
  },
  sheetHeaderText: {
    flex: 1,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  sheetSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  sheetLoading: {
    paddingVertical: 40,
  },
  postList: {
    gap: 4,
  },
  postRow: {
    gap: 4,
  },
  postItem: {
    flex: 1 / 3,
    aspectRatio: 1,
  },
  postImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  emptyText: {
    textAlign: 'center',
    paddingVertical: 40,
    fontSize: 14,
  },
});

export default PlacesMap;
