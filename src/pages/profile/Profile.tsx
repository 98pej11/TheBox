import React, {useState} from 'react';
import {View, Image, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import {Colors} from '@/styles/colors';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {observer} from 'mobx-react-lite';
import {accountStore} from '@/stores/accountStore';
import {friendsStore} from '@/stores/friendsStore';
import {chatStore} from '@/stores/chatStore';
import {createChatRoom} from '@/apis';
import PlusFriendIcon from '@/statics/icons/plus_friend.svg';
import {formatFullName} from '@/utils/nameUtils';

interface ProfileProps {
  isOwnProfile: boolean;
  userId?: number;
}

export default observer(function Profile({isOwnProfile, userId}: ProfileProps) {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [creatingRoom, setCreatingRoom] = useState(false);
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const userInfo = isOwnProfile ? accountStore.userInfo : friendsStore.userInfo;
  const userProfile = isOwnProfile
    ? accountStore.userProfile
    : friendsStore.userProfile;

  const hasProfileImage = userProfile.profileImageUrl !== '';

  const handleFriendsButtonPress = () => {
    navigation.navigate('FriendList');
  };

  const handleCreateChatRoom = async () => {
    if (!userId) return;

    try {
      setCreatingRoom(true);
      const newRoomData = await createChatRoom(userId);
      const friend = friendsStore.getFriend(userId);
      chatStore.setSelectedChatRoom({
        chatRoomId: newRoomData.chatRoomId,
        roomKey: newRoomData.roomKey,
        userSummary: {
          userId,
          firstName: friend?.firstName ?? friendsStore.userInfo.firstName,
          lastName: friend?.lastName ?? friendsStore.userInfo.lastName,
          profileImageUrl: friend?.imageUrl ?? friendsStore.userProfile.profileImageUrl ?? null,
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
    } finally {
      setCreatingRoom(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.totalBox}>
        <View>
          <AppText style={[styles.nickname, {color: theme.text}]}>
            {formatFullName(userInfo)}
          </AppText>
        </View>
        <View style={[styles.profileBox, {backgroundColor: theme.background}]}>
          {hasProfileImage ? (
            <Image
              source={{uri: userProfile.profileImageUrl}}
              style={[
                styles.profileImage,
                // 다크모드에서 이미지 로딩 전/실패 시에도 원형 영역이 보이도록 배경·테두리
                {
                  backgroundColor: colorScheme === 'dark' ? '#333' : '#F5F5F5',
                  borderColor: theme.border,
                  borderWidth: 1,
                },
              ]}
            />
          ) : (
            <View
              style={[
                styles.defaultProfileContainer,
                {
                  backgroundColor: colorScheme === 'dark' ? '#333' : '#F5F5F5',
                  borderColor: theme.border,
                  borderWidth: 1,
                },
              ]}>
              <AppText style={[styles.defaultProfileText, {color: theme.textSecondary}]}>
                no profile
              </AppText>
            </View>
          )}
        </View>
      </View>

      <View style={styles.buttonContainer}>
        {isOwnProfile ? (
          <>
            <TouchableOpacity
              style={[
                styles.button,
                {backgroundColor: colorScheme === 'dark' ? '#333' : '#ebebeb'},
              ]}
              onPress={() => navigation.navigate('ProfileEdit')}>
              <AppText style={[styles.buttonText, {color: theme.text}]}>
                프로필 관리
              </AppText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.button,
                {backgroundColor: colorScheme === 'dark' ? '#333' : '#ebebeb'},
              ]}
              onPress={handleFriendsButtonPress}>
              <AppText style={[styles.buttonText, {color: theme.text}]}>
                친구 관리
              </AppText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.button,
                {backgroundColor: colorScheme === 'dark' ? '#333' : '#ebebeb'},
              ]}
              onPress={() => navigation.navigate('Wishlist')}>
              <AppText style={[styles.buttonText, {color: theme.text}]}>
                위시리스트
              </AppText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.iconButton,
                {backgroundColor: colorScheme === 'dark' ? '#333' : '#F2F2F2'},
              ]}
              onPress={() => navigation.navigate('AddFriend')}>
              <PlusFriendIcon width={18} height={18} color={theme.text} />
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            style={[
              styles.button,
              styles.messageButton,
              {backgroundColor: theme.background, borderColor: theme.border},
              creatingRoom && styles.buttonDisabled,
            ]}
            onPress={handleCreateChatRoom}
            disabled={creatingRoom}>
            {creatingRoom ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={theme.text} />
                <AppText
                  style={[
                    styles.buttonText,
                    {marginLeft: 8, color: theme.text},
                  ]}>
                  생성 중...
                </AppText>
              </View>
            ) : (
              <AppText style={[styles.buttonText, {color: theme.text}]}>
                메세지 보내기
              </AppText>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    paddingVertical: 12,
  },
  nickname: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 6,
  },
  totalBox: {
    paddingHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  profileBox: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    height: 88,
  },
  profileImage: {
    width: 88,
    height: 88,
    borderRadius: 44,
  },
  defaultProfileContainer: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  defaultProfileText: {
    fontSize: 11,
    color: '#bbb',
    fontWeight: '400',
  },
  buttonContainer: {
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },
  button: {
    flex: 1,
    paddingVertical: 9,
    backgroundColor: '#F2F2F2',
    borderRadius: 10,
    alignItems: 'center',
  },
  messageButton: {
    flex: 1,
    marginHorizontal: 0,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#fff',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
