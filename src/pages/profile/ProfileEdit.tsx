import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
  useColorScheme,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {putMyProfile} from '@/apis';
import {observer} from 'mobx-react-lite';
import {useNavigation} from '@react-navigation/native';
import {accountStore} from '@/stores/accountStore';
import {uploadProfileImageToS3} from '@/utils/uploadUtils';
import {getMimeTypeFromPath} from '@/utils/fileUtils';
import {Colors} from '@/styles/colors';

const ProfileEdit = observer(() => {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const [profileImageUri, setProfileImageUri] = useState(
    accountStore.userProfile.profileImageUrl || '',
  );

  const openGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });

    if (result.canceled || result.assets.length === 0) return;

    const selectedAsset = result.assets[0];
    const uri = selectedAsset.uri;
    const fileName = selectedAsset.fileName || `profile_${Date.now()}.jpg`;
    const contentType = selectedAsset.mimeType || getMimeTypeFromPath(fileName);

    try {
      // 업로드 후 받은 CDN imageUrl을 PATCH /users/me의 profileImageUrl로 저장한다
      const imageUrl = await uploadProfileImageToS3(uri, contentType);
      setProfileImageUri(imageUrl);
    } catch (error) {
      console.error('Profile image upload failed:', error);
    }
  };

  const handleSave = async () => {
    try {
      await putMyProfile(profileImageUri, '', '');
      accountStore.updateProfile(profileImageUri, '', '');
      navigation.goBack();
    } catch (error) {
      console.error('Failed to save profile:', error);
      Alert.alert('오류', '프로필 저장에 실패했습니다.');
    }
  };
  return (
    <ScrollView style={[styles.container, {backgroundColor: theme.background}]}>
      <View style={styles.profileImageContainer}>
        <TouchableOpacity onPress={openGallery}>
          {profileImageUri ? (
            <Image
              source={{uri: profileImageUri}}
              style={[styles.profileImage, {borderColor: theme.border}]}
            />
          ) : (
            <View style={styles.defaultProfileContainer}>
              <Text style={styles.defaultProfileText}>no profile</Text>
            </View>
          )}
        </TouchableOpacity>
        <Text style={[styles.imageText, {color: theme.brand}]}>사진 수정</Text>
      </View>

      <TouchableOpacity
        style={[styles.buttonA, {backgroundColor: theme.brand}]}
        onPress={handleSave}>
        <Text style={[styles.buttonTextA, {color: theme.onBrand}]}>Confirm</Text>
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
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 20,
  },
  buttonA: {
    color: '#fff',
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
