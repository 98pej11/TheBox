import React, {useState} from 'react';
import {View, TextInput, TouchableOpacity, ActivityIndicator, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import {useNavigation} from '@react-navigation/native';
import {patchPassword} from '@/apis';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';
import {getSettingsStyles} from './settings.styles';
import {Colors} from '@/styles/colors';
import {showToast} from '@/stores/toastStore';
import {t} from '@/i18n';

// 회원가입과 동일한 최소 길이(12자 이상). 서버가 추가 검증 시 에러 메시지를 노출한다.
const MIN_LENGTH = 12;

const PasswordChange = () => {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const S = getSettingsStyles(colorScheme);
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const lengthValid = next.length >= MIN_LENGTH;
  const matchValid = next.length > 0 && next === confirm;
  const notSameAsCurrent = next.length === 0 || next !== current;
  const canSubmit =
    current.length > 0 &&
    lengthValid &&
    matchValid &&
    notSameAsCurrent &&
    !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) {
      return;
    }
    setServerError('');
    setSubmitting(true);
    try {
      await patchPassword(current, next);
      navigation.goBack();
      showToast(t('비밀번호를 바꿨어요. 다른 기기에서는 다시 로그인해 주세요.'));
    } catch (error: any) {
      const status = error?.response?.status;
      const message = error?.response?.data?.message;
      if (status === 400 || status === 401) {
        setServerError(
          message || t('현재 비밀번호가 올바르지 않거나 새 비밀번호가 규칙에 맞지 않습니다.'),
        );
      } else {
        setServerError(t('비밀번호 변경에 실패했습니다. 잠시 후 다시 시도해 주세요.'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingWrapper>
      <View style={S.container}>
        <View style={S.content}>
          <View style={S.fieldGroup}>
            <AppText style={S.label}>{t('현재 비밀번호')}</AppText>
            <TextInput
              style={[S.input, serverError ? S.inputError : null]}
              placeholder={t('현재 비밀번호')}
              placeholderTextColor={theme.placeholder}
              secureTextEntry
              value={current}
              onChangeText={text => {
                setCurrent(text);
                setServerError('');
              }}
            />

            <AppText style={S.label}>{t('새 비밀번호')}</AppText>
            <TextInput
              style={[
                S.input,
                next.length > 0 && !lengthValid ? S.inputError : null,
              ]}
              placeholder={t('새 비밀번호 (12자 이상)')}
              placeholderTextColor={theme.placeholder}
              secureTextEntry
              value={next}
              onChangeText={setNext}
            />
            {next.length > 0 && !lengthValid ? (
              <AppText style={S.errorText}>{t('비밀번호는 12자 이상이어야 합니다.')}</AppText>
            ) : next.length > 0 && !notSameAsCurrent ? (
              <AppText style={S.errorText}>
                {t('현재 비밀번호와 다른 비밀번호를 입력해 주세요.')}
              </AppText>
            ) : null}

            <AppText style={S.label}>{t('새 비밀번호 확인')}</AppText>
            <TextInput
              style={[
                S.input,
                confirm.length > 0 && !matchValid ? S.inputError : null,
              ]}
              placeholder={t('새 비밀번호 확인')}
              placeholderTextColor={theme.placeholder}
              secureTextEntry
              value={confirm}
              onChangeText={setConfirm}
            />
            {confirm.length > 0 && !matchValid ? (
              <AppText style={S.errorText}>{t('새 비밀번호가 일치하지 않습니다.')}</AppText>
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
              <AppText style={S.primaryButtonText}>{t('비밀번호 변경')}</AppText>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingWrapper>
  );
};

export default PasswordChange;
