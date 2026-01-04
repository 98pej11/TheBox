import React, {useState, useRef, useEffect} from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Text,
  Image,
  useColorScheme,
} from 'react-native';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {Colors} from '@/styles/colors';
import {RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {friendsStore} from '@/stores/friendsStore';
import {putFileUpload} from '@/apis/putFileUpload';
import {postUpload} from '@/apis/postUpload';
import {ImageCropper} from '@/components/ImageCropper';
import {VideoCropper} from '@/components/VideoCropper';
import {SelectionButtons} from '@/components/SelectionButtons';
import {SelectionModal} from '@/components/SelectionModal';
import {useModal} from '@/hooks/useModal';
import {useImageCrop} from '@/hooks/useImageCrop';
import {getMimeTypeFromPath, generateFileName} from '@/utils/fileUtils';
import {uploadImageToS3} from '@/utils/uploadUtils';

type NewPostRouteProp = RouteProp<RootStackParamList, 'NewPost'>;

export default function NewPost() {
  const route = useRoute<NewPostRouteProp>();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const {photo, video} = route.params;
  const mediaPath = photo || video;
  const isVideo = !!video;

  const [imageOrientation, setImageOrientation] = useState<
    'portrait' | 'landscape'
  >('portrait');
  const [text, setText] = useState('');
  const scrollViewRef = useRef<any>(null);

  const {isDragging} = useImageCrop();
  const {
    modalVisible,
    modalType,
    selectedItems,
    tempCategory,
    tempMention,
    tempLocation,
    openModal,
    closeModal,
    confirmModal,
    cancelModal,
    toggleCategorySelection,
    toggleMentionSelection,
    setLocationData,
  } = useModal();

  if (!mediaPath) {
    return (
      <View style={[styles.container, {backgroundColor: theme.background}]}>
        <Text style={[styles.errorText, {color: theme.text}]}>미디어 파일이 없습니다.</Text>
      </View>
    );
  }

  useEffect(() => {
    friendsStore.fetchFriendList();

    if (!isVideo && mediaPath) {
      Image.getSize(
        `file://${mediaPath}`,
        (width, height) => {
          const orientation = width > height ? 'landscape' : 'portrait';
          setImageOrientation(orientation);
        },
        error => {
          console.error('Image.getSize 실패:', error);
        },
      );
    }
  }, [isVideo, mediaPath]);

  const handleConfirm = async () => {
    try {
      const mimeType = getMimeTypeFromPath(mediaPath!);
      const fileName = generateFileName(mimeType);

      const fileUri = mediaPath;
      const response = await fetch(fileUri);
      const blob = await response.blob();
      const fileSize = blob.size;

      const filePath = await uploadImageToS3(
        fileUri,
        fileName,
        fileSize,
        mimeType,
        putFileUpload,
      );

      if (!filePath) {
        throw new Error('파일 업로드 실패');
      }

      const contentData = {
        contentType: mimeType,
        contentUrl: filePath,
      };

      const postData: any = {
        content: contentData,
      };

      if (text && text.trim() !== '') {
        postData.text = text.trim();
      }

      if (selectedItems.mention && selectedItems.mention.length > 0) {
        postData.tagIds = selectedItems.mention;
      }

      if (selectedItems.category && selectedItems.category.length > 0) {
        postData.categories = selectedItems.category;
      }

      await postUpload(postData);
      navigation.navigate('AllPosts');
    } catch (error) {
      console.error('업로드 실패:', error);
    }
  };

  return (
    <KeyboardAwareScrollView
      ref={scrollViewRef}
      style={[styles.container, {backgroundColor: theme.background}]}
      contentContainerStyle={styles.scrollContainer}
      enableOnAndroid={true}
      enableAutomaticScroll={true}
      keyboardOpeningTime={0}
      extraScrollHeight={150}
      scrollEnabled={!isDragging}
      keyboardShouldPersistTaps="handled">
      <SelectionButtons selectedItems={selectedItems} onOpenModal={openModal} />

      {isVideo ? (
        <VideoCropper video={mediaPath!} />
      ) : (
        <ImageCropper photo={mediaPath!} imageOrientation={imageOrientation} />
      )}

      <TextInput
        style={[
          styles.textInput,
          {
            backgroundColor: colorScheme === 'dark' ? '#262626' : '#fff',
            borderColor: theme.border,
            color: theme.text,
          },
        ]}
        placeholder="add the content..."
        placeholderTextColor={theme.textSecondary}
        multiline
        value={text}
        onChangeText={setText}
      />

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm}>
          <Text style={styles.buttonText}>Upload</Text>
        </TouchableOpacity>
      </View>

      {modalType === 'category' && (
        <SelectionModal
          visible={modalVisible}
          modalType={modalType}
          tempSelected={tempCategory}
          onClose={closeModal}
          onConfirm={confirmModal}
          onCancel={cancelModal}
          onToggleItem={
            toggleCategorySelection as (item: string | number | {}) => void
          }
        />
      )}

      {modalType === 'mention' && (
        <SelectionModal
          visible={modalVisible}
          modalType={modalType}
          tempSelected={tempMention}
          onClose={closeModal}
          onConfirm={confirmModal}
          onCancel={cancelModal}
          onToggleItem={
            toggleMentionSelection as (item: string | number | {}) => void
          }
        />
      )}

      {modalType === 'location' && (
        <SelectionModal
          visible={modalVisible}
          modalType={modalType}
          tempSelected={
            tempLocation.length > 0
              ? tempLocation[0]
              : {
                  locationName: '',
                  latitude: 0,
                  longitude: 0,
                }
          }
          onClose={closeModal}
          onConfirm={confirmModal}
          onCancel={cancelModal}
          onToggleItem={setLocationData as (item: string | number | {}) => void}
        />
      )}
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 50,
  },
  textInput: {
    marginTop: 16,
    marginBottom: 20,
    minHeight: 120,
    padding: 12,
    fontSize: 14,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
  },
  buttonContainer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  confirmButton: {
    backgroundColor: '#1FA1FF',
    paddingVertical: 12,
    paddingHorizontal: 60,
    borderRadius: 60,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  errorText: {
    color: '#ff0000',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 50,
  },
});
