import React, {useState, useEffect, useRef, useMemo, useCallback} from 'react';
import {observer} from 'mobx-react-lite';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  SafeAreaView,
  Modal,
  ScrollView,
  ActivityIndicator,
  Image,
  useColorScheme,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import postStore from '@/stores/postStore';
import {FeedCard, FeedMember} from '@/types/feedTypes';
import LogoIcon from '@/statics/icons/Feed/logo.svg';
import NoticeIcon from '@/statics/icons/Feed/notice.svg';
import SearchIcon from '@/statics/icons/Feed/search.svg';
import Footer from '@/components/Footer';
import PostItem from './PostItem';
import {useComments} from '@/hooks/useComments';
import {useEmojiReactions} from '@/hooks/useEmojiReactions';
import {Colors} from '@/styles/colors';
import {normalizeImageUrl} from '@/utils/dateUtils';

const EMOJI_OPTIONS = [
  {emoji: '❤️', iconType: 1},
  {emoji: '😊', iconType: 2},
  {emoji: '🥳', iconType: 3},
  {emoji: '😮', iconType: 4},
  {emoji: '😍', iconType: 5},
  {emoji: '🥲', iconType: 6},
];

const PIN_COLORS = [
  {bg: '#A8D8B9', text: '#2E5339'},
  {bg: '#A8C8E8', text: '#28425E'},
  {bg: '#C5B3E6', text: '#463263'},
  {bg: '#F5D5A8', text: '#6B4E1E'},
  {bg: '#F2B8C6', text: '#6E2B3D'},
  {bg: '#B8DEDE', text: '#2C5454'},
];

// 페이징 피드의 한 페이지 — 실제 카드 또는 (미게시 친구) 빈 자리
type FeedPage =
  | {type: 'card'; card: FeedCard; member: FeedMember}
  | {type: 'empty'; member: FeedMember};

export default observer(function AllPosts() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const flatListRef = useRef<FlatList>(null);

  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [pageHeight, setPageHeight] = useState(0);

  const comments = useComments();
  const emojiReactions = useEmojiReactions();

  const feed = postStore.feed;
  const members = feed?.members ?? [];
  // 뷰어가 24시간 내 미게시면 친구 카드를 게이팅(블러). 로딩 중엔 게이팅 안 함
  const viewerGated = feed ? !feed.viewer.hasPosted : false;

  // 호출 시점 기준 24시간 롤링 — 마운트 시 조회
  useEffect(() => {
    postStore.fetchFeed();
  }, []);

  // userId → 색상 (멤버 순서 기준)
  const colorByUserId = useMemo(() => {
    const map = new Map<number, (typeof PIN_COLORS)[0]>();
    members.forEach((m, i) => map.set(m.userId, PIN_COLORS[i % PIN_COLORS.length]));
    return map;
  }, [members]);

  // 선택된 필터에 따른 페이지 목록
  const pages = useMemo<FeedPage[]>(() => {
    if (selectedUserId === null) {
      // 전체 — 서버 순서 유지, 실제 카드만 (미게시 친구는 칩에서 흐리게 표시)
      return members.flatMap(m =>
        m.cards.map(card => ({type: 'card' as const, card, member: m})),
      );
    }
    const member = members.find(m => m.userId === selectedUserId);
    if (!member) return [];
    if (member.cards.length === 0) {
      // cards:[] 친구 — 블러 처리된 빈 자리 한 장
      return [{type: 'empty' as const, member}];
    }
    return member.cards.map(card => ({type: 'card' as const, card, member}));
  }, [members, selectedUserId]);

  // 필터 변경 시 맨 처음으로
  useEffect(() => {
    if (pages.length > 0 && pageHeight > 0) {
      flatListRef.current?.scrollToIndex({index: 0, animated: false});
    }
  }, [selectedUserId]);

  const goToCamera = useCallback(
    () => navigation.navigate('CameraScreen'),
    [navigation],
  );

  const renderPage = useCallback(
    ({item}: {item: FeedPage}) => {
      const color = colorByUserId.get(item.member.userId) ?? PIN_COLORS[0];
      const userName = item.member.firstName;

      if (item.type === 'empty') {
        return (
          <EmptyMemberPage
            pageHeight={pageHeight}
            userName={userName}
            color={color}
            profileImageUrl={item.member.profileImageUrl}
            theme={theme}
          />
        );
      }

      return (
        <PostItem
          card={item.card}
          pageHeight={pageHeight}
          userColor={color}
          userName={userName}
          profileImageUrl={item.member.profileImageUrl}
          locked={viewerGated}
          onLockedPress={goToCamera}
          commentText={comments.commentTexts[item.card.id] || ''}
          onCommentChange={text => comments.handleCommentChange(item.card.id, text)}
          onSendComment={() => comments.handleSendComment(item.card.id)}
          onEmojiButtonPress={() =>
            emojiReactions.handleEmojiButtonPress(item.card.id)
          }
          emojiButtonRef={ref => {
            if (ref) emojiReactions.emojiButtonRefs.current[item.card.id] = ref;
          }}
          inputRef={ref => {
            if (ref) comments.inputRefs.current[item.card.id] = ref;
          }}
        />
      );
    },
    [colorByUserId, pageHeight, viewerGated, goToCamera, theme, comments, emojiReactions],
  );

  const keyExtractor = useCallback(
    (item: FeedPage) =>
      item.type === 'card' ? `c${item.card.id}` : `e${item.member.userId}`,
    [],
  );

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      <SafeAreaView style={{backgroundColor: theme.background}} />

      {/* 헤더 */}
      <View style={[styles.header, {backgroundColor: theme.background}]}>
        <LogoIcon fill={theme.text} color={theme.text} />
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconButton}>
            <SearchIcon color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation.navigate('Notifications')}>
            <NoticeIcon color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* 게시 현황 요약 */}
      {feed && feed.totalMemberCount > 0 && (
        <Text style={[styles.summary, {color: theme.textSecondary}]}>
          친구 {feed.totalMemberCount}명 중 {feed.postedMemberCount}명이 최근
          24시간 내 게시했어요
        </Text>
      )}

      {/* BeReal식 게이팅 배너 */}
      {viewerGated && (
        <TouchableOpacity
          style={styles.gateBanner}
          activeOpacity={0.85}
          onPress={goToCamera}>
          <Text style={styles.gateBannerText}>
            🔒 게시물을 올리면 친구들의 소식을 볼 수 있어요
          </Text>
        </TouchableOpacity>
      )}

      {/* 사용자 필터 칩 — 본인 제외 친구 전원 */}
      {members.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipWrapper}
          contentContainerStyle={styles.chipRow}>
          <TouchableOpacity
            style={[
              styles.chip,
              selectedUserId === null
                ? styles.chipActive
                : {backgroundColor: theme.inputBackground},
            ]}
            onPress={() => setSelectedUserId(null)}>
            <Text
              style={[
                styles.chipText,
                selectedUserId === null
                  ? styles.chipTextActive
                  : {color: theme.text},
              ]}>
              전체
            </Text>
          </TouchableOpacity>
          {members.map(member => {
            const isActive = selectedUserId === member.userId;
            const color = colorByUserId.get(member.userId) ?? PIN_COLORS[0];
            // 24시간 내 미게시 친구는 흐리게 (블러 대상)
            const dimmed = member.cards.length === 0;
            return (
              <TouchableOpacity
                key={member.userId}
                style={[
                  styles.chip,
                  {
                    backgroundColor: isActive ? color.bg : theme.inputBackground,
                    opacity: dimmed && !isActive ? 0.45 : 1,
                  },
                ]}
                onPress={() => setSelectedUserId(member.userId)}>
                <Text
                  style={[
                    styles.chipText,
                    {
                      color: isActive ? color.text : theme.text,
                      fontWeight: isActive ? '600' : '500',
                    },
                  ]}>
                  {member.firstName}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {/* 페이징 피드 */}
      <View
        style={{flex: 1}}
        onLayout={e => {
          const h = e.nativeEvent.layout.height;
          if (h > 0) setPageHeight(h);
        }}>
        {postStore.isFeedLoading && !feed ? (
          <View style={styles.centerBox}>
            <ActivityIndicator color={theme.text} />
          </View>
        ) : members.length === 0 ? (
          <View style={styles.centerBox}>
            <Text style={[styles.emptyText, {color: theme.textSecondary}]}>
              아직 친구가 없어요
            </Text>
          </View>
        ) : pages.length === 0 ? (
          <View style={styles.centerBox}>
            <Text style={[styles.emptyText, {color: theme.textSecondary}]}>
              최근 24시간 내 게시물이 없어요
            </Text>
          </View>
        ) : (
          pageHeight > 0 && (
            <FlatList
              ref={flatListRef}
              data={pages}
              renderItem={renderPage}
              keyExtractor={keyExtractor}
              pagingEnabled
              showsVerticalScrollIndicator={false}
              getItemLayout={(_, index) => ({
                length: pageHeight,
                offset: pageHeight * index,
                index,
              })}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              style={{flex: 1}}
            />
          )
        )}
      </View>

      <Footer />

      {/* 이모지 모달 */}
      <Modal
        visible={emojiReactions.isReactionStatsOpen}
        transparent
        animationType="fade"
        onRequestClose={emojiReactions.closeReactionStatsModal}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={emojiReactions.closeReactionStatsModal}>
          {emojiReactions.emojiButtonLayout && (
            <View
              style={[
                styles.emojiPickerContainer,
                {
                  position: 'absolute',
                  left: Math.max(10, emojiReactions.emojiButtonLayout.x - 80),
                  top: Math.max(50, emojiReactions.emojiButtonLayout.y - 110),
                },
              ]}>
              <Text style={styles.emojiTitle}>Send Reaction</Text>
              <View style={styles.emojiRow}>
                {EMOJI_OPTIONS.map((opt, index) => {
                  const reactionData = postStore.reactionStat?.reactions.find(
                    r => r.iconType === opt.iconType,
                  );
                  const isMine = reactionData?.isMine || false;
                  return (
                    <View key={index} style={styles.emojiContainer}>
                      <TouchableOpacity
                        style={[styles.emojiItem, isMine && styles.emojiItemSelected]}
                        onPress={() =>
                          emojiReactions.handleEmojiPick(opt.emoji, opt.iconType)
                        }>
                        <Text style={styles.emojiText}>{opt.emoji}</Text>
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
            </View>
          )}
        </TouchableOpacity>
      </Modal>
    </View>
  );
});

// cards:[] 친구를 선택했을 때 보여주는 블러 처리된 빈 자리
interface EmptyMemberPageProps {
  pageHeight: number;
  userName: string;
  color: {bg: string; text: string};
  profileImageUrl: string | null;
  theme: (typeof Colors)['light'];
}

const EmptyMemberPage: React.FC<EmptyMemberPageProps> = ({
  pageHeight,
  userName,
  color,
  profileImageUrl,
  theme,
}) => (
  <View
    style={[
      styles.emptyMemberPage,
      {height: pageHeight, backgroundColor: theme.inputBackground},
    ]}>
    {profileImageUrl ? (
      <Image
        source={{uri: normalizeImageUrl(profileImageUrl)}}
        style={styles.emptyAvatar}
        blurRadius={12}
      />
    ) : (
      <View style={[styles.emptyAvatar, {backgroundColor: color.bg}]}>
        <Text style={[styles.emptyAvatarText, {color: color.text}]}>
          {userName.charAt(0)}
        </Text>
      </View>
    )}
    <Text style={[styles.emptyMemberName, {color: theme.text}]}>{userName}</Text>
    <Text style={[styles.emptyMemberText, {color: theme.textSecondary}]}>
      아직 최근 24시간 내 게시물이 없어요
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    marginLeft: 10,
    padding: 6,
  },
  summary: {
    fontSize: 12,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  gateBanner: {
    marginHorizontal: 20,
    marginTop: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
  gateBannerText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  chipWrapper: {
    marginTop: 12,
    flexGrow: 0,
  },
  chipRow: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipActive: {
    backgroundColor: '#1a1a1a',
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#ffffff',
    fontWeight: '600',
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
  emptyMemberPage: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 32,
  },
  emptyAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyAvatarText: {
    fontSize: 28,
    fontWeight: '700',
  },
  emptyMemberName: {
    fontSize: 18,
    fontWeight: '700',
  },
  emptyMemberText: {
    fontSize: 14,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  emojiPickerContainer: {
    backgroundColor: 'white',
    borderRadius: 50,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    minWidth: 320,
  },
  emojiTitle: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    padding: 8,
  },
  emojiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  emojiContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiItem: {
    padding: 2,
    borderRadius: 20,
    minWidth: 32,
    minHeight: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiItemSelected: {
    borderWidth: 2,
    borderColor: '#d3d3d3',
  },
  emojiText: {
    fontSize: 24,
    textAlign: 'center',
  },
});
