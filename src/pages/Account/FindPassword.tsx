import {
  TouchableOpacity,
  View,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  useColorScheme,
} from 'react-native';
import {useEffect, useRef, useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';
import {Colors} from '@/styles/colors';
import {RootStackParamList} from '@/types/navigationTypes';
import {
  patchPasswordReset,
  postEmailVerification,
  postPasswordResetEmail,
} from '@/apis';
import {AppText} from '@/components/AppText';
import {showToast} from '@/stores/toastStore';
import {t} from '@/i18n';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_LENGTH = 6;
// 비밀번호 변경 화면과 동일한 최소 검증 규칙(12자 이상)
const MIN_LENGTH = 12;
// 코드 검증 성공 시점부터 재설정 가능한 시간(서버 정책 10분)
const RESET_WINDOW_SEC = 10 * 60;

type Step = 'email' | 'code' | 'password';

const formatTime = (sec: number) => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

// 서버 throttle 응답("Request was throttled. Expected available in 48 seconds.")에서 초를 뽑는다
const parseThrottleSeconds = (message?: string) => {
  const matched = /(\d+)\s*seconds?/.exec(message ?? '');
  return matched ? Number(matched[1]) : null;
};

export default function FindPassword() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [remainSec, setRemainSec] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const startCountdown = (seconds: number) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setRemainSec(seconds);
    timerRef.current = setInterval(() => {
      setRemainSec(prev => {
        if (prev <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const lengthValid = password.length >= MIN_LENGTH;
  const matchValid = password.length > 0 && password === confirm;

  // 1단계: 인증 코드 발송 (계정 유무와 무관하게 항상 200)
  const handleSendCode = async () => {
    if (!EMAIL_REGEX.test(email.trim())) {
      setServerError(t('올바른 이메일 형식이 아닙니다.'));
      return;
    }
    setServerError('');
    setSubmitting(true);
    try {
      await postPasswordResetEmail(email.trim());
      setStep('code');
      setCode('');
      startCountdown(RESET_WINDOW_SEC);
    } catch (error: any) {
      const status = error?.response?.status;
      const message = error?.response?.data?.error;
      const throttleSec = parseThrottleSeconds(message);
      if (status === 429) {
        setServerError(
          throttleSec
            ? t('요청이 너무 잦습니다. {n}초 후 다시 시도해 주세요.', {n: throttleSec})
            : t('요청이 너무 잦습니다. 잠시 후 다시 시도해 주세요.'),
        );
      } else if (status === 400) {
        setServerError(message || t('올바른 이메일 형식이 아닙니다.'));
      } else {
        setServerError(
          t('인증 코드 발송에 실패했습니다. 잠시 후 다시 시도해 주세요.'),
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  // 2단계: 코드 검증 — 성공 시점부터 10분간 재설정 가능
  const handleVerifyCode = async () => {
    if (code.length !== CODE_LENGTH) {
      return;
    }
    setServerError('');
    setSubmitting(true);
    try {
      await postEmailVerification(email.trim(), code);
      setStep('password');
      startCountdown(RESET_WINDOW_SEC);
    } catch (error: any) {
      const status = error?.response?.status;
      const message = error?.response?.data?.error;
      const throttleSec = parseThrottleSeconds(message);
      if (status === 429) {
        setServerError(
          throttleSec
            ? t('요청이 너무 잦습니다. {n}초 후 다시 시도해 주세요.', {n: throttleSec})
            : t('요청이 너무 잦습니다. 잠시 후 다시 시도해 주세요.'),
        );
      } else if (status === 400 || status === 404) {
        setServerError(t('인증 코드가 올바르지 않거나 만료되었습니다.'));
      } else {
        setServerError(t('인증에 실패했습니다. 잠시 후 다시 시도해 주세요.'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  // 3단계: 새 비밀번호 설정 (서버는 email이 아닌 loginId를 받는다)
  const handleResetPassword = async () => {
    if (!lengthValid || !matchValid) {
      return;
    }
    setServerError('');
    setSubmitting(true);
    try {
      await patchPasswordReset(email.trim(), password);
      navigation.navigate('Login');
      showToast(t('비밀번호를 재설정했어요. 새 비밀번호로 로그인해 주세요.'));
    } catch (error: any) {
      const status = error?.response?.status;
      const message = error?.response?.data?.error;
      const throttleSec = parseThrottleSeconds(message);
      if (status === 429) {
        setServerError(
          throttleSec
            ? t('요청이 너무 잦습니다. {n}초 후 다시 시도해 주세요.', {n: throttleSec})
            : t('요청이 너무 잦습니다. 잠시 후 다시 시도해 주세요.'),
        );
      } else if (status === 400 || status === 401 || status === 403) {
        setServerError(
          t('인증이 만료되었거나 비밀번호가 규칙에 맞지 않습니다. 처음부터 다시 시도해 주세요.'),
        );
      } else {
        setServerError(
          t('비밀번호 재설정에 실패했습니다. 잠시 후 다시 시도해 주세요.'),
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = [
    styles.inputField,
    {
      backgroundColor: theme.inputBackground,
      borderColor: theme.inputBorder,
      color: theme.text,
    },
  ];

  const renderContent = () => {
    if (step === 'email') {
      return (
        <>
          <AppText variant="body" color="secondary" style={styles.description}>
            {t('가입하신 이메일 주소를 입력하시면{br}인증 코드를 보내드릴게요.', {br: '\n'})}
          </AppText>
          <View style={styles.inputBox}>
            <TextInput
              style={inputStyle}
              placeholder={t('가입한 이메일')}
              placeholderTextColor={theme.placeholder}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={text => {
                setEmail(text);
                setServerError('');
              }}
            />
            {serverError ? (
              <AppText variant="body" style={[styles.errorText, {color: theme.danger}]}>{serverError}</AppText>
            ) : null}
          </View>
        </>
      );
    }

    if (step === 'code') {
      return (
        <>
          <AppText variant="body" color="secondary" style={styles.description}>
            {t('{email}로{br}보내드린 6자리 인증 코드를 입력해 주세요.', {email, br: '\n'})}
          </AppText>
          <View style={styles.inputBox}>
            <TextInput
              style={inputStyle}
              placeholder={t('6자리 인증 코드')}
              placeholderTextColor={theme.placeholder}
              keyboardType="number-pad"
              maxLength={CODE_LENGTH}
              value={code}
              onChangeText={text => {
                setCode(text.replace(/\D/g, ''));
                setServerError('');
              }}
            />
            {remainSec > 0 ? (
              <AppText variant="body" color="secondary" style={styles.helperText}>
                {t('남은 시간 {time}', {time: formatTime(remainSec)})}
              </AppText>
            ) : (
              <AppText variant="body" style={[styles.errorText, {color: theme.danger}]}>
                {t('인증 시간이 만료되었습니다. 코드를 다시 받아주세요.')}
              </AppText>
            )}
            {serverError ? (
              <AppText variant="body" style={[styles.errorText, {color: theme.danger}]}>{serverError}</AppText>
            ) : null}
            <TouchableOpacity onPress={handleSendCode} disabled={submitting}>
              <AppText variant="body" color="secondary" style={styles.linkText}>
                {t('인증 코드 다시 받기')}
              </AppText>
            </TouchableOpacity>
          </View>
        </>
      );
    }

    return (
      <>
        <AppText variant="body" color="secondary" style={styles.description}>
          {t('새로 사용할 비밀번호를 입력해 주세요.')}
        </AppText>
        <View style={styles.inputBox}>
          <TextInput
            style={inputStyle}
            placeholder={t('새 비밀번호 (12자 이상)')}
            placeholderTextColor={theme.placeholder}
            secureTextEntry
            autoCapitalize="none"
            value={password}
            onChangeText={text => {
              setPassword(text);
              setServerError('');
            }}
          />
          {password.length > 0 && !lengthValid ? (
            <AppText variant="body" style={[styles.errorText, {color: theme.danger}]}>
              {t('비밀번호는 12자 이상이어야 합니다.')}
            </AppText>
          ) : null}
          <TextInput
            style={inputStyle}
            placeholder={t('새 비밀번호 확인')}
            placeholderTextColor={theme.placeholder}
            secureTextEntry
            autoCapitalize="none"
            value={confirm}
            onChangeText={text => {
              setConfirm(text);
              setServerError('');
            }}
          />
          {confirm.length > 0 && !matchValid ? (
            <AppText variant="body" style={[styles.errorText, {color: theme.danger}]}>{t('비밀번호가 일치하지 않습니다.')}</AppText>
          ) : null}
          {remainSec > 0 ? (
            <AppText variant="body" color="secondary" style={styles.helperText}>
              {t('{time} 안에 완료해 주세요.', {time: formatTime(remainSec)})}
            </AppText>
          ) : (
            <AppText variant="body" style={[styles.errorText, {color: theme.danger}]}>
              {t('인증이 만료되었습니다. 처음부터 다시 시도해 주세요.')}
            </AppText>
          )}
          {serverError ? (
            <AppText variant="body" style={[styles.errorText, {color: theme.danger}]}>{serverError}</AppText>
          ) : null}
        </View>
      </>
    );
  };

  const buttonLabel =
    step === 'email'
      ? t('인증 코드 받기')
      : step === 'code'
      ? t('인증하기')
      : t('비밀번호 재설정');

  const canSubmit =
    !submitting &&
    (step === 'email'
      ? email.trim().length > 0
      : step === 'code'
      ? code.length === CODE_LENGTH
      : lengthValid && matchValid);

  const handleSubmit =
    step === 'email'
      ? handleSendCode
      : step === 'code'
      ? handleVerifyCode
      : handleResetPassword;

  return (
    <KeyboardAvoidingWrapper>
      <View style={styles.content}>{renderContent()}</View>

      <View style={styles.buttonBox}>
        <TouchableOpacity
          style={[
            styles.buttonB,
            {
              backgroundColor: theme.buttonSecondary,
              borderColor: theme.buttonSecondaryBorder,
            },
            !canSubmit && styles.buttonDisabled,
          ]}
          disabled={!canSubmit}
          onPress={handleSubmit}>
          {submitting ? (
            <ActivityIndicator color={theme.buttonTextSecondary} />
          ) : (
            <AppText variant="bodyLarge" color="secondary">
              {buttonLabel}
            </AppText>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  description: {
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 70,
  },
  inputBox: {
    width: '100%',
    gap: 5,
    paddingHorizontal: 70,
  },
  buttonBox: {
    width: '100%',
    paddingBottom: 50,
    paddingHorizontal: 70,
  },
  inputField: {
    borderWidth: 1,
    height: 50,
    padding: 15,
    marginBottom: 10,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonB: {
    borderWidth: 1,
    height: 50,
    padding: 10,
    marginBottom: 10,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  helperText: {
    textAlign: 'center',
  },
  errorText: {
    lineHeight: 18,
    textAlign: 'center',
  },
  linkText: {
    textAlign: 'center',
    textDecorationLine: 'underline',
    marginTop: 8,
  },
});
