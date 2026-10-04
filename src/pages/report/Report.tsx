import React, {useState} from 'react';
import {View, ScrollView, TextInput, TouchableOpacity, Alert, ActivityIndicator, StyleSheet, useColorScheme, } from 'react-native';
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

const MAX_LENGTH = 500;

const REASONS: {value: ReportReason; label: string}[] = [
  {value: 'SPAM', label: '스팸·광고'},
  {value: 'HARASSMENT', label: '괴롭힘·욕설'},
  {value: 'INAPPROPRIATE_CONTENT', label: '부적절한 내용'},
  {value: 'OTHER', label: '기타'},
];

const TARGET_LABEL: Record<ReportTargetType, string> = {
  POST: '게시물',
  CHAT_MESSAGE: '메시지',
  USER: '사용자',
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

      Alert.alert('신고가 접수되었습니다', '검토 후 필요한 조치를 하겠습니다.', [
        {text: '확인', onPress: () => navigation.goBack()},
      ]);
    } catch (error: any) {
      const status = error?.response?.status;
      const message = error?.response?.data?.message;
      if (status === 404) {
        setServerError(`신고할 ${TARGET_LABEL[targetType]}을(를) 찾을 수 없습니다.`);
      } else if (status === 400) {
        setServerError(message || '입력 내용을 다시 확인해 주세요.');
      } else {
        setServerError('신고 접수에 실패했습니다. 잠시 후 다시 시도해 주세요.');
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
            이 {TARGET_LABEL[targetType]}을(를) 신고하는 이유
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

          <AppText style={S.label}>상세 내용 (선택)</AppText>
          <TextInput
            style={[S.input, styles.textArea]}
            placeholder="어떤 문제가 있었는지 알려 주세요."
            placeholderTextColor={theme.placeholder}
            multiline
            maxLength={MAX_LENGTH}
            textAlignVertical="top"
            value={detail}
            onChangeText={t => {
              setDetail(t);
              setServerError('');
            }}
          />
          <AppText style={[S.helperText, styles.counter]}>
            {detail.length} / {MAX_LENGTH}
          </AppText>

          <AppText style={S.label}>증거 사진 (선택)</AppText>
          <ImageAttachField image={image} onChange={setImage} />

          <AppText style={S.helperText}>
            신고한 사실은 상대방에게 알려지지 않습니다.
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
            <AppText style={S.destructiveButtonText}>신고하기</AppText>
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
