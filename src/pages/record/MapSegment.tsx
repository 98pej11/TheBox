import React, {useEffect, useState} from 'react';
import {StyleSheet, View, Image, Modal, TouchableOpacity, TouchableWithoutFeedback, FlatList, ActivityIndicator, Dimensions, NativeSyntheticEvent, NativeScrollEvent, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import MapView, {Marker} from 'react-native-maps';
import {Colors} from '@/styles/colors';
import {
  getPlaces,
  getPlaceVisitors,
  getPlacePosts,
  PlacePin,
  PlaceVisitor,
} from '@/apis';
import {accountStore} from '@/stores/accountStore';

const SHEET_HORIZONTAL_PADDING = 20;
const PHOTO_WIDTH = Dimensions.get('window').width - SHEET_HORIZONTAL_PADDING * 2;

const MIN_PIN_SIZE = 40;
const MAX_PIN_SIZE = 64;

const OWNER_COLORS = {
  mine: '#34C759',
  friend: '#9CA3AF',
};

// visitCount(강도)를 핀 지름(px)으로 매핑 — 합산 없이 사람별 값을 그대로 반영
const getPinSize = (visitCount: number) => {
  const size = MIN_PIN_SIZE + Math.sqrt(visitCount) * 10;
  return Math.min(size, MAX_PIN_SIZE);
};

interface DisplayPhoto {
  id: number | string;
  contentUrl: string;
}

interface PlacePinMarkerProps {
  pin: PlacePin;
  ringColor: string;
  onPress: () => void;
}

// 사진 썸네일 핀: 원형 사진 + 우하단 방문 횟수 뱃지.
// react-native-maps는 커스텀 마커 뷰가 바뀌면(이미지 로드 완료 등) tracksViewChanges로
// 다시 스냅샷을 떠야 하므로, 이미지가 로드되기 전까지만 true로 켜둔다.
const PlacePinMarker = ({pin, ringColor, onPress}: PlacePinMarkerProps) => {
  const [imageReady, setImageReady] = useState(!pin.latestContentUrl);
  const size = getPinSize(pin.visitCount);
  const badgeColor =
    ringColor === OWNER_COLORS.mine ? OWNER_COLORS.mine : OWNER_COLORS.friend;

  return (
    <Marker
      coordinate={{latitude: pin.latitude, longitude: pin.longitude}}
      tracksViewChanges={!imageReady}
      onPress={onPress}>
      <View style={[styles.pinWrap, {width: size, height: size + 6}]}>
        {pin.latestContentUrl ? (
          <Image
            source={{uri: pin.latestContentUrl}}
            style={[
              styles.pinThumb,
              {width: size, height: size, borderRadius: size / 2},
            ]}
            onLoadEnd={() => setImageReady(true)}
          />
        ) : (
          <View
            style={[
              styles.pinThumb,
              styles.pinFallback,
              {
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: ringColor,
              },
            ]}
          />
        )}
        <View style={[styles.pinBadge, {backgroundColor: badgeColor}]}>
          <AppText style={styles.pinBadgeText}>{pin.visitCount}</AppText>
        </View>
      </View>
    </Marker>
  );
};

const MapSegment = () => {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const isDark = colorScheme === 'dark';

  const [pins, setPins] = useState<PlacePin[]>([]);
  const [selectedPin, setSelectedPin] = useState<PlacePin | null>(null);
  const [visitors, setVisitors] = useState<PlaceVisitor[]>([]);
  const [isLoadingVisitors, setIsLoadingVisitors] = useState(false);

  // 상단 대표 사진 영역: 기본은 장소 대표 사진 1장, 친구를 탭하면 그 친구의
  // 사진들로 교체되고 여러 장이면 스와이프로 넘겨볼 수 있다.
  const [activeVisitorId, setActiveVisitorId] = useState<number | null>(null);
  const [activePhotos, setActivePhotos] = useState<DisplayPhoto[]>([]);
  const [isLoadingActivePhotos, setIsLoadingActivePhotos] = useState(false);
  const [activePage, setActivePage] = useState(0);

  useEffect(() => {
    const fetchPins = async () => {
      try {
        const data = await getPlaces();
        setPins(data || []);
      } catch {
        setPins([]);
      }
    };
    fetchPins();
  }, []);

  const handlePinPress = async (pin: PlacePin) => {
    setSelectedPin(pin);
    setActiveVisitorId(null);
    setActivePage(0);
    setActivePhotos(
      pin.latestContentUrl
        ? [{id: 'representative', contentUrl: pin.latestContentUrl}]
        : [],
    );
    setIsLoadingVisitors(true);
    try {
      const data = await getPlaceVisitors(pin.placeId);
      setVisitors(data || []);
    } catch {
      setVisitors([]);
    } finally {
      setIsLoadingVisitors(false);
    }
  };

  const closeSheet = () => {
    setSelectedPin(null);
    setVisitors([]);
    setActiveVisitorId(null);
    setActivePhotos([]);
  };

  const selectFriendPhotos = async (visitor: PlaceVisitor) => {
    if (!selectedPin) return;
    setActiveVisitorId(visitor.userId);
    setActivePage(0);
    setIsLoadingActivePhotos(true);
    try {
      const posts = await getPlacePosts(
        visitor.userId,
        selectedPin.locationName,
      );
      setActivePhotos(
        (posts || []).map(post => ({id: post.id, contentUrl: post.contentUrl})),
      );
    } catch {
      setActivePhotos([]);
    } finally {
      setIsLoadingActivePhotos(false);
    }
  };

  const handlePhotoScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const page = Math.round(e.nativeEvent.contentOffset.x / PHOTO_WIDTH);
    setActivePage(page);
  };

  const myVisit = visitors.find(v => v.userId === accountStore.userId);
  const friendVisitors = visitors.filter(
    v => v.userId !== accountStore.userId,
  );

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: 37.5665,
          longitude: 126.978,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}>
        {pins.map((pin, index) => {
          const isMine = pin.userId === accountStore.userId;
          return (
            <PlacePinMarker
              key={`${pin.userId}-${pin.placeId}-${index}`}
              pin={pin}
              ringColor={isMine ? OWNER_COLORS.mine : OWNER_COLORS.friend}
              onPress={() => handlePinPress(pin)}
            />
          );
        })}
      </MapView>

      <Modal
        transparent
        visible={!!selectedPin}
        onRequestClose={closeSheet}
        animationType="slide">
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={closeSheet}>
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
            <AppText style={[styles.sheetTitle, {color: theme.text}]}>
              {selectedPin?.locationName}
            </AppText>

            {isLoadingVisitors ? (
              <ActivityIndicator
                size="small"
                color={theme.text}
                style={styles.loading}
              />
            ) : (
              <FlatList
                data={friendVisitors}
                keyExtractor={item => item.userId.toString()}
                contentContainerStyle={styles.visitorList}
                ListHeaderComponent={
                  <>
                    <View
                      style={[
                        styles.photoBox,
                        {backgroundColor: theme.border},
                      ]}>
                      {isLoadingActivePhotos ? (
                        <ActivityIndicator
                          size="small"
                          color={theme.text}
                          style={styles.photoLoading}
                        />
                      ) : activePhotos.length === 0 ? (
                        <View style={styles.photoEmpty}>
                          <AppText
                            style={{color: theme.textSecondary, fontSize: 12}}>
                            사진이 없습니다.
                          </AppText>
                        </View>
                      ) : (
                        <FlatList
                          data={activePhotos}
                          keyExtractor={item => item.id.toString()}
                          horizontal
                          pagingEnabled
                          showsHorizontalScrollIndicator={false}
                          onMomentumScrollEnd={handlePhotoScroll}
                          renderItem={({item}) => (
                            <Image
                              source={{uri: item.contentUrl}}
                              style={styles.photoPage}
                              resizeMode="contain"
                            />
                          )}
                        />
                      )}
                      {activePhotos.length > 1 && (
                        <View style={styles.pageCounter}>
                          <AppText style={styles.pageCounterText}>
                            {activePage + 1}/{activePhotos.length}
                          </AppText>
                        </View>
                      )}
                    </View>

                    {myVisit && myVisit.tasteScore != null ? (
                      <View
                        style={[
                          styles.scoreBadge,
                          {backgroundColor: theme.border},
                        ]}>
                        <AppText style={[styles.scoreValue, {color: theme.text}]}>
                          {myVisit.tasteScore.toFixed(1)}
                        </AppText>
                        <AppText
                          style={[
                            styles.scoreCaption,
                            {color: theme.textSecondary},
                          ]}>
                          / 5 · 내 취향
                        </AppText>
                      </View>
                    ) : null}

                    <AppText
                      style={[
                        styles.friendSectionLabel,
                        {color: theme.textSecondary},
                      ]}>
                      다녀간 친구 · 탭하면 사진 보기
                    </AppText>
                  </>
                }
                ListEmptyComponent={
                  <AppText
                    style={[styles.emptyText, {color: theme.textSecondary}]}>
                    다녀간 친구가 없습니다.
                  </AppText>
                }
                renderItem={({item}) => {
                  const isActive = item.userId === activeVisitorId;
                  return (
                    <TouchableOpacity
                      style={[
                        styles.visitorRow,
                        isActive && {backgroundColor: theme.border},
                      ]}
                      onPress={() => selectFriendPhotos(item)}>
                      <Image
                        source={{uri: item.profileImageUrl}}
                        style={styles.visitorAvatar}
                      />
                      <AppText
                        style={[
                          styles.visitorName,
                          {color: theme.text},
                          isActive && {fontWeight: '700'},
                        ]}>
                        {item.displayName}
                      </AppText>
                      {item.tasteScore != null ? (
                        <AppText
                          style={[
                            styles.visitorScore,
                            {color: theme.textSecondary},
                          ]}>
                          {item.tasteScore.toFixed(1)}/5
                        </AppText>
                      ) : null}
                    </TouchableOpacity>
                  );
                }}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  pinWrap: {
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  pinThumb: {
    borderWidth: 2.5,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 5,
  },
  pinFallback: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  pinBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    minWidth: 20,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 5,
    borderWidth: 1.5,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinBadgeText: {
    color: '#fff',
    fontSize: 10,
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
    maxHeight: '80%',
    paddingBottom: 24,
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
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  loading: {
    paddingVertical: 24,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 24,
  },
  visitorList: {
    paddingHorizontal: 20,
  },
  photoBox: {
    width: PHOTO_WIDTH,
    aspectRatio: 4 / 3,
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
  },
  photoPage: {
    width: PHOTO_WIDTH,
    height: '100%',
  },
  photoLoading: {
    flex: 1,
  },
  photoEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageCounter: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  pageCounterText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    alignSelf: 'flex-start',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 16,
  },
  scoreValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  scoreCaption: {
    fontSize: 11,
  },
  friendSectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  visitorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
    gap: 12,
  },
  visitorAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  visitorName: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  visitorScore: {
    fontSize: 12,
    fontWeight: '500',
  },
});

export default MapSegment;
