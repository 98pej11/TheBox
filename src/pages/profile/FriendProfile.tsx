import React, {useState} from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Linking,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';

import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {friendsStore} from '@/stores/friendsStore';
import {createChatRoom} from '@/apis/createChatRoom';

interface FriendProfileProps {
  friendId: number;
}

const FriendProfile = ({friendId}: FriendProfileProps) => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  // 채팅방 생성 로딩 상태
  const [creatingRoom, setCreatingRoom] = useState(false);

  const handleLinkPress = () => {
    Linking.openURL(friendsStore.userProfile.profileLink);
  };

  // 채팅방 생성 및 이동
  const handleCreateChatRoom = async () => {
    try {
      setCreatingRoom(true);
      console.log('새 채팅룸 생성 중...');

      // props로 받은 friendId 사용
      if (!friendId) {
        console.error('Friend ID가 없습니다.');
        return;
      }

      const newRoomData = await createChatRoom(friendId);
      console.log('생성된 채팅룸:', newRoomData);

      // 생성된 채팅룸으로 네비게이션
      navigation.navigate('ChatRoom', {
        roomId: newRoomData.chatRoomId,
      });
    } catch (err) {
      console.error('채팅룸 생성 실패:', err);
      // 에러 처리 - 사용자에게 알림 가능
      // Alert.alert('오류', '채팅룸을 생성하는데 실패했습니다.');
    } finally {
      setCreatingRoom(false);
    }
  };
  // 프로필 이미지가 있는지 확인
  const hasProfileImage = friendsStore.userProfile.profileImageUrl !== '';

  // 소개글이 없으면 하이픈 처리
  const profileMessage =
    friendsStore.userProfile.profileMessage !== ''
      ? friendsStore.userProfile.profileMessage
      : '-';

  // 링크가 있는지 확인
  const hasProfileLink = friendsStore.userProfile.profileLink !== '';

  return (
    <View style={styles.container}>
      <View style={[styles.totalBox, !hasProfileLink && styles.totalBoxNoLink]}>
        <View>
          <Text style={styles.nickname}>
            {friendsStore.userInfo.lastName} {friendsStore.userInfo.firstName}
          </Text>
          <Text style={styles.introduce}>{profileMessage}</Text>
        </View>
        <View style={styles.profileBox}>
          {hasProfileImage ? (
            <Image
              source={{uri: friendsStore.userProfile.profileImageUrl}}
              style={styles.profileImage}
            />
          ) : (
            <View style={styles.defaultProfileContainer}>
              <Text style={styles.defaultProfileText}>no profile</Text>
            </View>
          )}
        </View>
      </View>

      {/* 링크가 있을 때만 링크 컨테이너 표시 */}
      {hasProfileLink && (
        <View style={styles.linkContainer}>
          <Text style={styles.linkText} onPress={handleLinkPress}>
            {friendsStore.userProfile.profileLink}
          </Text>
        </View>
      )}

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, creatingRoom && styles.buttonDisabled]}
          onPress={handleCreateChatRoom}
          disabled={creatingRoom}>
          {creatingRoom ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#333" />
              <Text style={[styles.buttonText, {marginLeft: 8}]}>
                생성 중...
              </Text>
            </View>
          ) : (
            <Text style={styles.buttonText}>메세지 보내기</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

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
    paddingHorizontal: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 0, // 기본 마진
  },
  totalBoxNoLink: {
    marginBottom: 10, // 링크가 없을 때 추가 마진
  },
  profileBox: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: '#fff',
    height: 100,
  },
  introduceBox: {},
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
    marginTop: 5,
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  linkContainer: {
    paddingHorizontal: 40,
    // marginTop: 20,
    marginBottom: 15,
  },
  linkText: {
    fontSize: 16,
    color: '#587fd3',
  },
  buttonContainer: {
    paddingHorizontal: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  button: {
    paddingHorizontal: 40,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: '#DBDBDB',
    borderRadius: 5,
    alignItems: 'center',
    flex: 1,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 14,
    color: '#333',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default FriendProfile;
