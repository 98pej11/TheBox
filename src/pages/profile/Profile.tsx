import React, {useState} from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Linking,
  TouchableOpacity,
  ActivityIndicator,
  useColorScheme,
} from 'react-native';
import {Colors} from '@/styles/colors';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {observer} from 'mobx-react-lite';
import {accountStore} from '@/stores/accountStore';
import {friendsStore} from '@/stores/friendsStore';
import {createChatRoom} from '@/apis/createChatRoom';
import PlusFriendIcon from '@/statics/icons/plus_friend.svg';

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
  const profileMessage = userProfile.profileMessage || '-';
  const hasProfileLink = userProfile.profileLink !== '';

  const handleLinkPress = () => {
    if (hasProfileLink) {
      Linking.openURL(userProfile.profileLink);
    }
  };

  const handleFriendsButtonPress = () => {
    navigation.navigate('FriendList');
  };

  const handleCreateChatRoom = async () => {
    if (!userId) return;

    try {
      setCreatingRoom(true);
      const newRoomData = await createChatRoom(userId);
      navigation.navigate('ChatRoom', {
        roomId: newRoomData.chatRoomId,
      });
    } catch (error) {
      console.error('채팅룸 생성 실패:', error);
    } finally {
      setCreatingRoom(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.totalBox, !hasProfileLink && styles.totalBoxNoLink]}>
        <View>
          <Text style={[styles.nickname, {color: theme.text}]}>
            {userInfo.lastName} {userInfo.firstName}
          </Text>
          <Text style={[styles.introduce, {color: theme.text}]}>
            {profileMessage}
          </Text>
        </View>
        <View style={[styles.profileBox, {backgroundColor: theme.background}]}>
          {hasProfileImage ? (
            <Image
              source={{uri: userProfile.profileImageUrl}}
              style={styles.profileImage}
            />
          ) : (
            <View style={styles.defaultProfileContainer}>
              <Text style={styles.defaultProfileText}>no profile</Text>
            </View>
          )}
        </View>
      </View>

      {hasProfileLink && (
        <View style={styles.linkContainer}>
          <Text style={styles.linkText} onPress={handleLinkPress}>
            {userProfile.profileLink}
          </Text>
        </View>
      )}

      <View style={styles.buttonContainer}>
        {isOwnProfile ? (
          <>
            <TouchableOpacity
              style={[
                styles.button,
                {backgroundColor: colorScheme === 'dark' ? '#333' : '#ebebeb'},
              ]}
              onPress={() => navigation.navigate('ProfileEdit')}>
              <Text style={[styles.buttonText, {color: theme.text}]}>
                프로필 관리
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.button,
                {backgroundColor: colorScheme === 'dark' ? '#333' : '#ebebeb'},
              ]}
              onPress={handleFriendsButtonPress}>
              <Text style={[styles.buttonText, {color: theme.text}]}>
                친구 관리
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('AddFriend')}>
              <PlusFriendIcon color={theme.text} fontSize={12} />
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
                <Text
                  style={[
                    styles.buttonText,
                    {marginLeft: 8, color: theme.text},
                  ]}>
                  생성 중...
                </Text>
              </View>
            ) : (
              <Text style={[styles.buttonText, {color: theme.text}]}>
                메세지 보내기
              </Text>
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
    paddingVertical: 10,
  },
  nickname: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  totalBox: {
    paddingHorizontal: 35,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalBoxNoLink: {
    marginBottom: 10,
  },
  profileBox: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: '#fff',
    height: 100,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  defaultProfileContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#EFEFEF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  defaultProfileText: {
    fontSize: 14,
    color: '#777',
    fontWeight: '500',
  },
  introduce: {
    margin: 5,
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  linkContainer: {
    paddingHorizontal: 40,
    marginBottom: 15,
  },
  linkText: {
    fontSize: 16,
    color: '#587fd3',
  },
  buttonContainer: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  button: {
    paddingHorizontal: 40,
    paddingVertical: 7,
    backgroundColor: '#ebebeb',
    borderRadius: 5,
    alignItems: 'center',
  },
  messageButton: {
    flex: 1,
    marginHorizontal: 10,
    borderWidth: 1,
    borderColor: '#DBDBDB',
    backgroundColor: '#fff',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
