import React, {useEffect, useState} from 'react';
import {View, TouchableOpacity, StyleSheet, TextInput, FlatList, Alert, RefreshControl, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import Footer from '@/components/Footer';
import {Colors} from '@/styles/colors';
import SearchIcon from '@/statics/icons/search.svg';
import XIcon from '@/statics/icons/x.svg';
import SendIcon from '@/statics/icons/send_friend.svg';
import DeleteIcon from '@/statics/icons/delete_friend.svg';
import {friendsStore} from '@/stores/friendsStore';
import {chatStore} from '@/stores/chatStore';
import {createChatRoom} from '@/apis';
import {observer} from 'mobx-react-lite';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {Friend} from '@/types/friendTypes';
import {formatFullName} from '@/utils/nameUtils';
import {Avatar} from '@/components/Avatar';
import {SkeletonList} from '@/components/Skeleton';
import {EmptyState} from '@/components/EmptyState';
import {showToast} from '@/stores/toastStore';
import PlusFriendIcon from '@/statics/icons/plus_friend.svg';
import {t} from '@/i18n';

export default observer(function FriendList() {
  const [searchText, setSearchText] = useState('');
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const [loaded, setLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    friendsStore.fetchFriendList().finally(() => setLoaded(true));
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await friendsStore.fetchFriendList();
    setRefreshing(false);
  };

  // MobX observable에서 직접 계산 (useEffect 대신)
  const filteredFriends = searchText === ''
    ? friendsStore.friendList
    : friendsStore.friendList.filter(friend =>
        formatFullName(friend)
          .toLowerCase()
          .includes(searchText.toLowerCase()),
      );

  const handleFriendPress = async (friend: Friend) => {
    await friendsStore.fetchFriendProfile(friend.id);
    navigation.navigate('FriendFeed', {id: friend.id});
  };

  const handleSend = async (id: number) => {
    try {
      const newRoomData = await createChatRoom(id);
      const friend = friendsStore.getFriend(id);
      chatStore.setSelectedChatRoom({
        chatRoomId: newRoomData.chatRoomId,
        roomKey: newRoomData.roomKey,
        userSummary: {
          userId: id,
          firstName: friend?.firstName ?? '',
          lastName: friend?.lastName ?? '',
          profileImageUrl: friend?.imageUrl ?? null,
        },
        lastMessage: null,
      });
      navigation.navigate('ChatRoom', {});
    } catch (error: any) {
      const status = error?.response?.status;
      const serverMessage = error?.response?.data?.error;
      console.error('채팅룸 생성 실패:', status, error?.response?.data, error?.message);
      showToast(serverMessage || t('채팅방을 열지 못했어요. 잠시 후 다시 시도해 주세요.'));
    }
  };

  const handleDelete = (id: number) => {
    Alert.alert(
      t('친구 삭제'),
      t('정말 삭제하시겠습니까?'),
      [
        {text: t('취소'), style: 'cancel'},
        {
          text: t('삭제'),
          style: 'destructive',
          onPress: async () => {
            await friendsStore.deleteFriend(id);
            // 스토어가 실패를 삼키므로 목록에 남아 있는지로 결과를 판단한다
            showToast(friendsStore.getFriend(id) ? t('친구를 삭제하지 못했어요.') : t('친구를 삭제했어요.'));
          },
        },
      ],
      {cancelable: true},
    );
  };

  const renderFriendItem = ({item}: {item: Friend}) => (
    <View style={styles.friendItem}>
      <TouchableOpacity
        style={styles.friendInfo}
        onPress={() => handleFriendPress(item)}>
        <Avatar uri={item.imageUrl} size={40} style={styles.profileImage} />
        <AppText style={[styles.friendName, {color: theme.text}]}>
          {formatFullName(item)}
        </AppText>
      </TouchableOpacity>
      <View style={styles.actionButtons}>
        <TouchableOpacity
          onPress={() => handleSend(item.id)}
          style={styles.iconButton}>
          <SendIcon width={22} height={22} color={theme.text} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleDelete(item.id)}
          style={styles.iconButton}>
          <DeleteIcon width={22} height={22} color={theme.text} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      <View style={styles.inputContainer}>
        <View style={styles.iconContainer}>
          <SearchIcon width={20} height={20} color={theme.textSecondary} />
        </View>
        <TextInput
          style={[styles.input, {backgroundColor: theme.inputBackground, borderColor: theme.border, color: theme.text}]}
          placeholder={t('친구 검색')}
          placeholderTextColor={theme.textSecondary}
          value={searchText}
          onChangeText={setSearchText}
        />
        {searchText.length > 0 && (
          <TouchableOpacity
            style={styles.clearIconContainer}
            onPress={() => setSearchText('')}>
            <XIcon width={15} height={15} color={theme.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.listWrapper}>
        <AppText style={[styles.listTitle, {color: theme.text}]}>
          {t('내 친구 ({shown}/{total})', {shown: filteredFriends.length, total: friendsStore.friendCount})}
        </AppText>
        {!loaded && friendsStore.friendList.length === 0 ? (
          <SkeletonList rows={6} avatarSize={40} />
        ) : (
          <FlatList
            data={filteredFriends}
            renderItem={renderFriendItem}
            keyExtractor={item => item.id.toString()}
            contentContainerStyle={styles.listContent}
            keyboardDismissMode="on-drag"
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={theme.text} />
            }
            ListEmptyComponent={
              searchText ? (
                <EmptyState icon={SearchIcon} title={t("'{query}' 친구를 찾지 못했어요", {query: searchText})} description={t('이름을 다시 확인해 주세요.')} />
              ) : (
                <EmptyState
                  icon={PlusFriendIcon}
                  title={t('아직 친구가 없어요')}
                  description={t('초대 링크나 QR 코드로 친구를 추가해 보세요.')}
                  actionLabel={t('친구 추가하기')}
                  onAction={() => navigation.navigate('AddFriend')}
                />
              )
            }
          />
        )}
      </View>
      <Footer />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  inputContainer: {
    padding: 30,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center', // 수평 정렬
  },
  iconContainer: {
    position: 'absolute', // 아이콘을 텍스트 왼쪽에 고정
    left: 40, // 왼쪽 여백 (paddingLeft보다 조금 더 큰 값을 설정)
    zIndex: 1, // 아이콘이 다른 요소들 위에 오도록 설정
  },
  input: {
    height: 40,
    borderRadius: 25,
    paddingLeft: 50, // 아이콘을 피하기 위해 텍스트의 왼쪽 여백을 더 추가
    fontSize: 16,
    borderWidth: 1,
    width: '100%',
  },
  clearIconContainer: {
    position: 'absolute',
    right: 40, // 오른쪽 여백
    zIndex: 2,
  },
  listWrapper: {
    flex: 1,
  },
  // Footer(absolute)에 마지막 친구가 가리지 않도록
  listContent: {
    flexGrow: 1,
    paddingBottom: 110,
  },
  listTitle: {
    fontSize: 18,
    padding: 20,
  },
  friendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 20,
  },
  friendInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  friendName: {
    fontSize: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    right: 30,
  },
  iconButton: {
    marginLeft: 10,
  },
});
