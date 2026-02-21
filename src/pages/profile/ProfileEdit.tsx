import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  useColorScheme,
} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import {request, PERMISSIONS, RESULTS} from 'react-native-permissions';
import {putMyProfile} from '@/apis/putMyProfile';
import {postImgUpload} from '@/apis/postImgUpload';
import {observer} from 'mobx-react-lite';
import {useNavigation} from '@react-navigation/native';
import {accountStore} from '@/stores/accountStore';
import {uploadImageToS3} from '@/utils/uploadUtils';
import {Colors} from '@/styles/colors';

const ProfileEdit = observer(() => {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const [nickname, setNickname] = useState(accountStore.loginId || '');
  const [profileMessage, setProfileMessage] = useState(
    accountStore.userProfile.profileMessage || '',
  );
  const [profileLink, setProfileLink] = useState(
    accountStore.userProfile.profileLink || '',
  );
  const [profileImageUri, setProfileImageUri] = useState(
    accountStore.userProfile.profileImageUrl || '',
  );

  const requestGalleryPermission = async () => {
    try {
      const result = await request(PERMISSIONS.IOS.PHOTO_LIBRARY);
      if (result === RESULTS.GRANTED) {
        openGallery();
      }
    } catch (error) {
      console.error('Permission error:', error);
    }
  };

  const openGallery = () => {
    launchImageLibrary({mediaType: 'photo'}, async response => {
      if (response.didCancel || response.errorCode) return;
      if (!response.assets || response.assets.length === 0) return;

      const selectedAsset = response.assets[0];
      let {uri, fileName, fileSize, type} = selectedAsset;

      if (!fileName || !fileSize || !type || !uri) return;

      if (fileName.length > 50) {
        const extension = fileName.split('.').pop();
        fileName = `profile_${Date.now()}.${extension}`;
      }

      try {
        const filePath = await uploadImageToS3(
          uri,
          fileName,
          fileSize,
          'PROFILE_IMAGE',
          postImgUpload,
        );
        setProfileImageUri(filePath);
      } catch (error) {
        console.error('프로필 이미지 업로드 실패:', error);
      }
    });
  };

  const handleSave = async () => {
    try {
      accountStore.updateProfile(profileImageUri, profileMessage, profileLink);
      await putMyProfile(profileImageUri, profileMessage, profileLink);
      navigation.goBack();
    } catch (error) {
      console.error('Failed to save profile:', error);
    }
  };
  return (
    <ScrollView style={[styles.container, {backgroundColor: theme.background}]}>
      <View style={styles.profileImageContainer}>
        <TouchableOpacity onPress={requestGalleryPermission}>
          {accountStore.userProfile.profileImageUrl ? (
            <Image
              source={{uri: accountStore.userProfile.profileImageUrl}}
              style={[styles.profileImage, {borderColor: theme.border}]}
            />
          ) : (
            <View style={styles.defaultProfileContainer}>
              <Text style={styles.defaultProfileText}>no profile</Text>
            </View>
          )}
        </TouchableOpacity>
        <Text style={styles.imageText}>사진 수정</Text>
      </View>

      <View style={styles.form}>
        <View style={styles.row}>
          <Text style={[styles.rowLabel, {color: theme.text}]}>닉네임</Text>
          <TextInput
            value={nickname}
            onChangeText={setNickname}
            style={[
              styles.input,
              {
                borderColor: theme.border,
                color: theme.text,
                backgroundColor: colorScheme === 'dark' ? '#262626' : '#fff',
              },
            ]}
            placeholder="닉네임을 입력하세요"
            placeholderTextColor={theme.textSecondary}
          />
        </View>

        <View style={styles.row}>
          <Text style={[styles.rowLabel, {color: theme.text}]}>소개글</Text>
          <TextInput
            value={profileMessage}
            onChangeText={setProfileMessage}
            style={[
              styles.input,
              {
                height: 100,
                textAlignVertical: 'top',
                borderColor: theme.border,
                color: theme.text,
                backgroundColor: colorScheme === 'dark' ? '#262626' : '#fff',
              },
            ]}
            placeholder="소개글을 입력하세요"
            placeholderTextColor={theme.textSecondary}
            multiline
          />
        </View>

        <View style={styles.row}>
          <Text style={[styles.rowLabel, {color: theme.text}]}>링크</Text>
          <TextInput
            value={profileLink}
            onChangeText={setProfileLink}
            style={[
              styles.input,
              {
                borderColor: theme.border,
                color: theme.text,
                backgroundColor: colorScheme === 'dark' ? '#262626' : '#fff',
              },
            ]}
            placeholder="링크를 입력하세요"
            placeholderTextColor={theme.textSecondary}
          />
        </View>
      </View>

      <TouchableOpacity style={styles.buttonA} onPress={handleSave}>
        <Text style={styles.buttonTextA}>Confirm</Text>
      </TouchableOpacity>
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  profileImageContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: '#ddd',
  },
  defaultProfileContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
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
  imageText: {
    color: '#007AFF', // 하늘색
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 20,
  },
  form: {
    marginBottom: 30,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 10,
    width: 80,
  },
  input: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    fontSize: 16,
    color: '#333',
  },
  buttonA: {
    color: '#fff',
    backgroundColor: '#007AFF',
    height: 50,
    padding: 10,
    marginBottom: 10,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center', // 가로 면적을 줄이기 위해 'stretch' 대신 'center'로 변경
    width: '40%', // 버튼 가로 크기를 80%로 설정
  },
  buttonTextA: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ProfileEdit;
