import React from 'react';
import {View, TouchableOpacity, Image, StyleSheet, useColorScheme} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {X} from 'phosphor-react-native';
import {AppText} from '@/components/AppText';
import {Colors} from '@/styles/colors';
import {getMimeTypeFromPath} from '@/utils/fileUtils';
import {t} from '@/i18n';

export interface AttachedImage {
  uri: string;
  mimeType: string;
}

interface ImageAttachFieldProps {
  image: AttachedImage | null;
  onChange: (image: AttachedImage | null) => void;
}

// 사진 1장을 골라 미리보기로 보여주는 첨부 칸. 업로드는 제출 시점에 화면이 직접 한다.
export function ImageAttachField({image, onChange}: ImageAttachFieldProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });

    if (result.canceled || result.assets.length === 0) return;

    const asset = result.assets[0];
    onChange({
      uri: asset.uri,
      mimeType: asset.mimeType || getMimeTypeFromPath(asset.fileName || asset.uri),
    });
  };

  if (image) {
    return (
      <View style={styles.imageWrap}>
        <Image
          source={{uri: image.uri}}
          style={[styles.image, {borderColor: theme.border}]}
        />
        <TouchableOpacity
          style={[styles.removeImage, {backgroundColor: theme.text}]}
          accessibilityRole="button"
          accessibilityLabel={t('첨부한 사진 삭제')}
          hitSlop={12}
          onPress={() => onChange(null)}>
          <X size={12} color={theme.background} weight="bold" />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <TouchableOpacity
      style={[
        styles.addImage,
        {borderColor: theme.inputBorder, backgroundColor: theme.inputBackground},
      ]}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={t('사진 첨부')}
      onPress={pickImage}>
      <AppText style={[styles.addImageText, {color: theme.textSecondary}]}>+</AppText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  imageWrap: {
    width: 88,
    height: 88,
  },
  image: {
    width: 88,
    height: 88,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  removeImage: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addImage: {
    width: 88,
    height: 88,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addImageText: {
    fontSize: 28,
    lineHeight: 32,
  },
});
