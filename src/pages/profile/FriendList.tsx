import React, {useEffect, useState} from 'react';
import {View, TouchableOpacity, StyleSheet, TextInput, Image, FlatList, Alert, useColorScheme, } from 'react-native';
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

export default observer(function FriendList() {
  const [searchText, setSearchText] = useState('');
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  useEffect(() => {
    friendsStore.fetchFriendList();
  }, []);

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
      navigation.navigate('ChatRoom');
    } catch (error: any) {
      const status = error?.response?.status;
      const serverMessage = error?.response?.data?.error;
      console.error('채팅룸 생성 실패:', status, error?.response?.data, error?.message);
      Alert.alert(
        '채팅방을 열지 못했습니다',
        serverMessage || `status ${status ?? '?'}: ${error?.message ?? '알 수 없는 오류'}`,
      );
    }
  };

  const handleDelete = (id: number) => {
    Alert.alert(
      '친구 삭제',
      '정말 삭제하시겠습니까?',
      [
        {text: '취소', style: 'cancel'},
        {text: '삭제', onPress: () => friendsStore.deleteFriend(id)},
      ],
      {cancelable: true},
    );
  };

  const renderFriendItem = ({item}: {item: Friend}) => (
    <View style={styles.friendItem}>
      <TouchableOpacity
        style={styles.friendInfo}
        onPress={() => handleFriendPress(item)}>
        <Image source={{uri: item.imageUrl}} style={styles.profileImage} />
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
          style={[styles.input, {backgroundColor: colorScheme === 'dark' ? '#262626' : '#f0f0f0', borderColor: theme.border, color: theme.text}]}
          placeholder="search your friend"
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
      <View>
        <AppText style={[styles.listTitle, {color: theme.text}]}>
          Your Friends ({filteredFriends.length}/{friendsStore.friendCount})
        </AppText>
        <FlatList
          data={filteredFriends}
          renderItem={renderFriendItem}
          keyExtractor={item => item.id.toString()}
        />
      </View>
      <Footer />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    backgroundColor: '#fff',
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
    backgroundColor: '#f0f0f0',
    paddingLeft: 50, // 아이콘을 피하기 위해 텍스트의 왼쪽 여백을 더 추가
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#ddd',
    width: '100%',
  },
  clearIconContainer: {
    position: 'absolute',
    right: 40, // 오른쪽 여백
    zIndex: 2,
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
    color: '#333',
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
