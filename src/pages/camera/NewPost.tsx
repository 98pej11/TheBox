import React, {useState, useRef, useEffect} from 'react';
import {View, StyleSheet, TextInput, TouchableOpacity, Image, Alert, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {Colors} from '@/styles/colors';
import {RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {friendsStore} from '@/stores/friendsStore';
import {getNotificationSettings, patchNotificationSettings, postUpload, postWishlistComplete} from '@/apis';
import {ImageCropper, ImageCropperHandle} from '@/components/ImageCropper';
import {VideoCropper} from '@/components/VideoCropper';
import {SelectionButtons} from '@/components/SelectionButtons';
import {SelectionModal} from '@/components/SelectionModal';
import {LocationConsentModal} from '@/components/LocationConsentModal';
import {showToast} from '@/stores/toastStore';
import {useModal} from '@/hooks/useModal';
import {useImageCrop} from '@/hooks/useImageCrop';
import {getMimeTypeFromPath, toFileUri} from '@/utils/fileUtils';
import {uploadPostMediaToS3} from '@/utils/uploadUtils';
import {t} from '@/i18n';

type NewPostRouteProp = RouteProp<RootStackParamList, 'NewPost'>;

export default function NewPost() {
  const route = useRoute<NewPostRouteProp>();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const {photo, video, wishlistItemId} = route.params;
  const mediaPath = photo || video;
  const isVideo = !!video;

  const [imageOrientation, setImageOrientation] = useState<
    'portrait' | 'landscape'
  >('portrait');
  const [text, setText] = useState('');
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const scrollViewRef = useRef<any>(null);
  const cropperRef = useRef<ImageCropperHandle>(null);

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

  // 위치 저장 동의(locationCaptureEnabled). 동의 전에는 장소 선택창을 열지 않는다 — 서버가 위치를 버리기 때문
  const [consentVisible, setConsentVisible] = useState(false);
  const locationAgreed = useRef(false);

  const handleOpenModal = async (type: 'category' | 'mention' | 'location') => {
    if (type === 'location' && !locationAgreed.current) {
      try {
        locationAgreed.current = (await getNotificationSettings()).locationCaptureEnabled === true;
      } catch {
        // 설정을 못 읽으면 동의 화면을 보여 다시 받는다
      }
      if (!locationAgreed.current) {
        setConsentVisible(true);
        return;
      }
    }
    openModal(type);
  };

  const handleConsent = async (agreed: boolean) => {
    setConsentVisible(false);
    try {
      await patchNotificationSettings({locationCaptureEnabled: agreed});
    } catch {
      showToast(t('설정을 변경하지 못했습니다. 다시 시도해 주세요.'));
      return;
    }
    if (agreed) {
      locationAgreed.current = true;
      openModal('location');
    }
  };

  useEffect(() => {
    friendsStore.fetchFriendList();

    if (!isVideo && mediaPath) {
      Image.getSize(
        toFileUri(mediaPath),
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

  // 훅을 모두 부른 뒤에 분기한다 (조기 return이 훅 순서를 바꾸면 크래시)
  if (!mediaPath) {
    return (
      <View style={[styles.container, {backgroundColor: theme.background}]}>
        <AppText style={[styles.errorText, {color: theme.text}]}>{t('미디어 파일이 없습니다.')}</AppText>
      </View>
    );
  }

  const handleConfirm = async () => {
    try {
      let uploadPath = mediaPath!;
      let mimeType = getMimeTypeFromPath(mediaPath!);

      // 이미지는 사용자가 맞춘 크롭/줌을 실제로 반영해 업로드한다.
      // 크롭 결과는 항상 JPEG로 저장되므로 contentType도 image/jpeg로 맞춘다.
      // 실패하면 null이 와서 원본을 그대로 올린다.
      if (!isVideo) {
        const croppedUri = await cropperRef.current?.getCroppedImageAsync();
        if (croppedUri) {
          uploadPath = croppedUri;
          mimeType = 'image/jpeg';
        }
      }

      // 서버가 mediaKey 소유자/재사용 여부를 검증하므로 contentUrl에는 mediaKey를 그대로 넣는다
      const mediaKey = await uploadPostMediaToS3(uploadPath, mimeType);

      const postData: any = {
        content: {
          contentType: mimeType,
          contentUrl: mediaKey,
        },
        shotAt: new Date().toISOString(),
        mediaDuration: isVideo ? videoDuration : null,
        frameCount: 1,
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

      if (selectedItems.location && selectedItems.location.length > 0) {
        postData.location = selectedItems.location[0];
      }

      const result = await postUpload(postData);

      if (wishlistItemId) {
        try {
          await postWishlistComplete(wishlistItemId, result.data.id);
        } catch (completeError: any) {
          // 게시물 업로드는 이미 성공했으므로 완료 연결 실패로 흐름을 막지 않는다.
          // 다만 조용히 넘어가면 "사진은 올라갔는데 위시는 그대로"인 이유를
          // 사용자가 알 길이 없으므로 결과만 알린다.
          const completeMessage = completeError?.response?.data?.error;
          console.error(
            '위시리스트 완료 연결 실패:',
            completeError?.response?.status,
            completeError?.response?.data,
          );
          Alert.alert(
            t('위시리스트 완료 처리만 실패했습니다'),
            completeMessage ||
              t('사진은 정상적으로 게시됐습니다. 위시리스트 항목은 그대로 남아 있으니 잠시 후 다시 시도해주세요.'),
          );
        }
      }

      navigation.navigate('AllPosts');
    } catch (error: any) {
      const status = error?.response?.status;
      const serverMessage = error?.response?.data?.error;
      console.error('업로드 실패:', status, error?.response?.data, error?.message);
      if (error?.response?.data?.code === 'BLOCKED_WORD') {
        Alert.alert(t('게시글을 업로드하지 못했습니다'), t('사용할 수 없는 표현이 있어요'));
        return;
      }
      Alert.alert(
        t('게시글을 업로드하지 못했습니다'),
        serverMessage || `status ${status ?? '?'}: ${error?.message ?? t('알 수 없는 오류')}`,
      );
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
      <SelectionButtons selectedItems={selectedItems} onOpenModal={handleOpenModal} />

      {isVideo ? (
        <VideoCropper video={mediaPath!} onDurationChange={setVideoDuration} />
      ) : (
        <ImageCropper
          ref={cropperRef}
          photo={mediaPath!}
          imageOrientation={imageOrientation}
        />
      )}

      <TextInput
        style={[
          styles.textInput,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            color: theme.text,
          },
        ]}
        placeholder={t('내용을 입력하세요...')}
        placeholderTextColor={theme.textSecondary}
        multiline
        value={text}
        onChangeText={setText}
      />

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.confirmButton, {backgroundColor: theme.brand}]}
          onPress={handleConfirm}>
          <AppText style={[styles.buttonText, {color: theme.onBrand}]}>{t('업로드')}</AppText>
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

      <LocationConsentModal visible={consentVisible} onAnswer={handleConsent} />
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    borderRadius: 8,
  },
  buttonContainer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  confirmButton: {
    paddingVertical: 12,
    paddingHorizontal: 60,
    borderRadius: 60,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 50,
  },
});
