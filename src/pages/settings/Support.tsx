import React, {useState} from 'react';
import {View, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet, useColorScheme, } from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {AppText} from '@/components/AppText';
import {ChoiceChip} from '@/components/ChoiceChip';
import {ImageAttachField, AttachedImage} from '@/components/ImageAttachField';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';
import {postFeedback} from '@/apis';
import type {FeedbackKind, FeedbackCategory, FeedbackReplyChannel} from '@/apis';
import {uploadFeedbackImageToS3} from '@/utils/uploadUtils';
import {getSettingsStyles} from './settings.styles';
import {Colors} from '@/styles/colors';
import {showToast} from '@/stores/toastStore';
import {t} from '@/i18n';

const MAX_LENGTH = 1000;

const KINDS: {value: FeedbackKind; label: string; hint: string}[] = [
  {value: 'INQUIRY', label: t('문의'), hint: t('답변이 필요한 질문이나 문제')},
  {value: 'FEEDBACK', label: t('의견'), hint: t('답변 없이 전달만 하는 의견')},
];

const CATEGORIES: {value: FeedbackCategory; label: string}[] = [
  {value: 'BUG', label: t('오류')},
  {value: 'SUGGESTION', label: t('제안')},
  {value: 'ACCOUNT', label: t('계정')},
  {value: 'USAGE', label: t('이용 방법')},
  {value: 'OTHER', label: t('기타')},
];

const REPLY_CHANNELS: {value: FeedbackReplyChannel; label: string}[] = [
  {value: 'BOTH', label: t('앱 알림 + 이메일')},
  {value: 'IN_APP', label: t('앱 알림')},
  {value: 'EMAIL', label: t('이메일')},
];

// 고객센터 — 마이피드 우측 상단 메뉴 > 고객센터에서 진입. 문의/의견을 접수한다.
const Support = () => {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const S = getSettingsStyles(colorScheme);
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const [kind, setKind] = useState<FeedbackKind>('INQUIRY');
  const [category, setCategory] = useState<FeedbackCategory | null>(null);
  const [content, setContent] = useState('');
  const [image, setImage] = useState<AttachedImage | null>(null);
  const [replyChannel, setReplyChannel] = useState<FeedbackReplyChannel>('BOTH');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const isInquiry = kind === 'INQUIRY';
  const trimmed = content.trim();
  const canSubmit = category !== null && trimmed.length > 0 && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit || category === null) {
      return;
    }
    setServerError('');
    setSubmitting(true);
    try {
      // imageKey는 한 번만 쓸 수 있어, 제출할 때마다 새로 업로드해 받는다
      const imageKey = image
        ? await uploadFeedbackImageToS3(image.uri, image.mimeType)
        : undefined;

      await postFeedback({
        kind,
        category,
        content: trimmed,
        imageKey,
        replyChannel: isInquiry ? replyChannel : undefined,
      });

      navigation.goBack();
      showToast(
        isInquiry
          ? t('문의가 접수됐어요. 확인 후 선택하신 방법으로 답변드릴게요.')
          : t('의견이 전달됐어요. 소중한 의견 감사합니다.'),
      );
    } catch (error: any) {
      const status = error?.response?.status;
      const message = error?.response?.data?.message;
      if (status === 400) {
        setServerError(message || t('입력 내용을 다시 확인해 주세요.'));
      } else {
        setServerError(t('접수에 실패했습니다. 잠시 후 다시 시도해 주세요.'));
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
          <AppText style={S.label}>{t('유형')}</AppText>
          <View style={styles.chipRow}>
            {KINDS.map(k => (
              <ChoiceChip
                key={k.value}
                label={k.label}
                selected={kind === k.value}
                onPress={() => setKind(k.value)}
              />
            ))}
          </View>
          <AppText style={S.helperText}>
            {KINDS.find(k => k.value === kind)?.hint}
          </AppText>

          <AppText style={S.label}>{t('분류')}</AppText>
          <View style={styles.chipRow}>
            {CATEGORIES.map(c => (
              <ChoiceChip
                key={c.value}
                label={c.label}
                selected={category === c.value}
                onPress={() => setCategory(c.value)}
              />
            ))}
          </View>

          <AppText style={S.label}>{t('내용')}</AppText>
          <TextInput
            style={[S.input, styles.textArea, serverError ? S.inputError : null]}
            placeholder={
              isInquiry
                ? t('어떤 점이 궁금하거나 불편하셨나요?')
                : t('전하고 싶은 의견을 적어 주세요.')
            }
            placeholderTextColor={theme.placeholder}
            multiline
            maxLength={MAX_LENGTH}
            textAlignVertical="top"
            value={content}
            onChangeText={text => {
              setContent(text);
              setServerError('');
            }}
          />
          <AppText style={[S.helperText, styles.counter]}>
            {content.length} / {MAX_LENGTH}
          </AppText>

          <AppText style={S.label}>{t('사진 첨부 (선택)')}</AppText>
          <ImageAttachField image={image} onChange={setImage} />

          {isInquiry ? (
            <>
              <AppText style={S.label}>{t('답변 받는 방법')}</AppText>
              <View style={styles.chipRow}>
                {REPLY_CHANNELS.map(r => (
                  <ChoiceChip
                    key={r.value}
                    label={r.label}
                    selected={replyChannel === r.value}
                    onPress={() => setReplyChannel(r.value)}
                  />
                ))}
              </View>
              <AppText style={S.helperText}>
                {t('앱 알림을 고르면 답변이 알림 목록에 도착합니다.')}
              </AppText>
            </>
          ) : null}

          {serverError ? <AppText style={S.errorText}>{serverError}</AppText> : null}
        </View>

        <TouchableOpacity
          style={[S.primaryButton, !canSubmit && S.primaryButtonDisabled]}
          disabled={!canSubmit}
          activeOpacity={0.8}
          onPress={handleSubmit}>
          {submitting ? (
            <ActivityIndicator color={theme.onBrand} />
          ) : (
            <AppText style={S.primaryButtonText}>
              {isInquiry ? t('문의 보내기') : t('의견 보내기')}
            </AppText>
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
    height: 160,
    paddingTop: 14,
    paddingBottom: 14,
  },
  counter: {
    textAlign: 'right',
  },
});

export default Support;
