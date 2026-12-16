import React, {useState} from 'react';
import {View, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet, useColorScheme, } from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {AppText} from '@/components/AppText';
import {ChoiceChip} from '@/components/ChoiceChip';
import {ImageAttachField, AttachedImage} from '@/components/ImageAttachField';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';
import {postReport} from '@/apis';
import type {ReportReason, ReportTargetType} from '@/apis';
import {uploadReportImageToS3} from '@/utils/uploadUtils';
import {RootStackParamList} from '@/types/navigationTypes';
import {getSettingsStyles} from '@/pages/settings/settings.styles';
import {Colors} from '@/styles/colors';
import {showToast} from '@/stores/toastStore';
import {t} from '@/i18n';

const MAX_LENGTH = 500;

const REASONS: {value: ReportReason; label: string}[] = [
  {value: 'SPAM', label: t('스팸·광고')},
  {value: 'HARASSMENT', label: t('괴롭힘·욕설')},
  {value: 'INAPPROPRIATE_CONTENT', label: t('부적절한 내용')},
  {value: 'OTHER', label: t('기타')},
];

const REASON_TITLE: Record<ReportTargetType, string> = {
  POST: t('이 게시물을 신고하는 이유'),
  CHAT_MESSAGE: t('이 메시지를 신고하는 이유'),
  USER: t('이 사용자를 신고하는 이유'),
};

const NOT_FOUND: Record<ReportTargetType, string> = {
  POST: t('신고할 게시물을 찾을 수 없습니다.'),
  CHAT_MESSAGE: t('신고할 메시지를 찾을 수 없습니다.'),
  USER: t('신고할 사용자를 찾을 수 없습니다.'),
};

// 신고 — 게시물 상세, 채팅 메시지 길게 누르기, 친구 프로필에서 진입
const Report = () => {
  const navigation = useNavigation();
  const {targetType, targetId} =
    useRoute<RouteProp<RootStackParamList, 'Report'>>().params;
  const colorScheme = useColorScheme();
  const S = getSettingsStyles(colorScheme);
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const [reason, setReason] = useState<ReportReason | null>(null);
  const [detail, setDetail] = useState('');
  const [image, setImage] = useState<AttachedImage | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const canSubmit = reason !== null && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit || reason === null) {
      return;
    }
    setServerError('');
    setSubmitting(true);
    try {
      // imageKey는 한 번만 쓸 수 있어, 제출할 때마다 새로 업로드해 받는다
      const imageKey = image
        ? await uploadReportImageToS3(image.uri, image.mimeType)
        : undefined;

      await postReport({
        targetType,
        targetId,
        reason,
        detail: detail.trim() || undefined,
        imageKey,
      });

      navigation.goBack();
      showToast(t('신고가 접수됐어요. 검토 후 필요한 조치를 할게요.'));
    } catch (error: any) {
      const status = error?.response?.status;
      const message = error?.response?.data?.message;
      if (status === 404) {
        setServerError(NOT_FOUND[targetType]);
      } else if (status === 400) {
        setServerError(message || t('입력 내용을 다시 확인해 주세요.'));
      } else {
        setServerError(t('신고 접수에 실패했습니다. 잠시 후 다시 시도해 주세요.'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingWrapper>
      <ScrollView
        style={S.container}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled">
        <View style={S.fieldGroup}>
          <AppText style={S.label}>
            {REASON_TITLE[targetType]}
          </AppText>
          <View style={styles.chipRow}>
            {REASONS.map(r => (
              <ChoiceChip
                key={r.value}
                label={r.label}
                selected={reason === r.value}
                onPress={() => setReason(r.value)}
              />
            ))}
          </View>

          <AppText style={S.label}>{t('상세 내용 (선택)')}</AppText>
          <TextInput
            style={[S.input, styles.textArea]}
            placeholder={t('어떤 문제가 있었는지 알려 주세요.')}
            placeholderTextColor={theme.placeholder}
            multiline
            maxLength={MAX_LENGTH}
            textAlignVertical="top"
            value={detail}
            onChangeText={text => {
              setDetail(text);
              setServerError('');
            }}
          />
          <AppText style={[S.helperText, styles.counter]}>
            {detail.length} / {MAX_LENGTH}
          </AppText>

          <AppText style={S.label}>{t('증거 사진 (선택)')}</AppText>
          <ImageAttachField image={image} onChange={setImage} />

          <AppText style={S.helperText}>
            {t('신고한 사실은 상대방에게 알려지지 않습니다.')}
          </AppText>

          {serverError ? <AppText style={S.errorText}>{serverError}</AppText> : null}
        </View>

        <TouchableOpacity
          style={[S.destructiveButton, !canSubmit && S.primaryButtonDisabled]}
          disabled={!canSubmit}
          activeOpacity={0.8}
          onPress={handleSubmit}>
          {submitting ? (
            <ActivityIndicator color={theme.danger} />
          ) : (
            <AppText style={S.destructiveButtonText}>{t('신고하기')}</AppText>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingWrapper>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 40,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  textArea: {
    height: 130,
    paddingTop: 14,
    paddingBottom: 14,
  },
  counter: {
    textAlign: 'right',
  },
});

export default Report;
