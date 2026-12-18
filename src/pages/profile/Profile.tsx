import React, {useState} from 'react';
import {View, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, useColorScheme, } from 'react-native';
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
import {DotsThree} from 'phosphor-react-native';
import {formatFullName} from '@/utils/nameUtils';
import {Avatar} from '@/components/Avatar';
import {showToast} from '@/stores/toastStore';
import {t} from '@/i18n';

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
      navigation.navigate('ChatRoom', {});
    } catch (error: any) {
      const status = error?.response?.status;
      const serverMessage = error?.response?.data?.error;
      console.error('채팅룸 생성 실패:', status, error?.response?.data, error?.message);
      showToast(serverMessage || t('채팅방을 열지 못했어요. 잠시 후 다시 시도해 주세요.'));
    } finally {
      setCreatingRoom(false);
    }
  };

  const confirmBlock = (id: number) => {
    Alert.alert(
      t('친구 차단'),
      t('차단하면 친구 목록에서 사라지고, 해제 전까지 다시 친구가 될 수 없어요. 상대에게는 알리지 않아요.'),
      [
        {text: t('취소'), style: 'cancel'},
        {
          text: t('차단'),
          style: 'destructive',
          onPress: async () => {
            // 차단하면 더는 친구가 아니라 이 프로필을 볼 수 없다
            if (await friendsStore.blockFriend(id)) navigation.goBack();
          },
        },
      ],
    );
  };

  const openUserMenu = (id: number) => {
    Alert.alert(formatFullName(userInfo), undefined, [
      {
        text: t('신고하기'),
        onPress: () => navigation.navigate('Report', {targetType: 'USER', targetId: id}),
      },
      {text: t('차단하기'), style: 'destructive', onPress: () => confirmBlock(id)},
      {text: t('취소'), style: 'cancel'},
    ], {cancelable: true});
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
          <Avatar
            uri={userProfile.profileImageUrl}
            size={88}
            style={{borderWidth: 1, borderColor: theme.border}}
          />
        </View>
      </View>

      <View style={styles.buttonContainer}>
        {isOwnProfile ? (
          <>
            <TouchableOpacity
              style={[
                styles.button,
                {backgroundColor: theme.elevated},
              ]}
              onPress={() => navigation.navigate('ProfileEdit')}>
              <AppText style={[styles.buttonText, {color: theme.text}]}>
                {t('프로필 관리')}
              </AppText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.button,
                {backgroundColor: theme.elevated},
              ]}
              onPress={handleFriendsButtonPress}>
              <AppText style={[styles.buttonText, {color: theme.text}]}>
                {t('친구 관리')}
              </AppText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.button,
                {backgroundColor: theme.elevated},
              ]}
              onPress={() => navigation.navigate('Wishlist')}>
              <AppText style={[styles.buttonText, {color: theme.text}]}>
                {t('위시리스트')}
              </AppText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.iconButton,
                {backgroundColor: theme.elevated},
              ]}
              onPress={() => navigation.navigate('AddFriend')}>
              <PlusFriendIcon width={18} height={18} color={theme.text} />
            </TouchableOpacity>
          </>
        ) : (
          <>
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
                  {t('생성 중...')}
                </AppText>
              </View>
            ) : (
              <AppText style={[styles.buttonText, {color: theme.text}]}>
                {t('메세지 보내기')}
              </AppText>
            )}
          </TouchableOpacity>
          {userId ? (
            <TouchableOpacity
              style={[styles.iconButton, {backgroundColor: theme.elevated}]}
              accessibilityRole="button"
              accessibilityLabel={t('더 보기')}
              onPress={() => openUserMenu(userId)}>
              <DotsThree size={18} color={theme.text} weight="bold" />
            </TouchableOpacity>
          ) : null}
          </>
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
    borderRadius: 10,
    alignItems: 'center',
  },
  messageButton: {
    flex: 1,
    marginHorizontal: 0,
    borderWidth: 1,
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
