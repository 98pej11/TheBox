import {useState} from 'react';
import {View, TextInput, TouchableOpacity, useColorScheme} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';

import {getStyles} from './Create.styles';
import {RootStackParamList} from '@/types/navigationTypes';
import {accountStore} from '@/stores/accountStore';
import {postEmailVerification} from '@/apis';
import {observer} from 'mobx-react-lite';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';
import {Colors} from '@/styles/colors';
import {Button} from '@/components/Button';
import {AppText} from '@/components/AppText';
import {t} from '@/i18n';
import {showToast} from '@/stores/toastStore';

export default observer(function Verification() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const S = getStyles(colorScheme);
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');

  const isValid = accountStore.digitCode.length === 6;

  // 코드가 틀린 채 넘어가면 비밀번호·이름·생일을 다 입력한 뒤에야 가입이 실패한다 — 여기서 확인하고 막는다
  const confirm = async () => {
    setChecking(true);
    setError('');
    try {
      await postEmailVerification(accountStore.userInfo.email, accountStore.digitCode);
      navigation.navigate('Password');
    } catch (e: any) {
      const status = e?.response?.status;
      setError(
        status && status < 500
          ? t('인증 코드가 맞지 않거나 만료됐어요. 다시 확인해 주세요.')
          : t('인증 코드를 확인하지 못했어요. 잠시 뒤 다시 시도해 주세요.'),
      );
    } finally {
      setChecking(false);
    }
  };

  const resend = async () => {
    setResending(true);
    const sent = await accountStore.sendEmailCode();
    setResending(false);
    setError('');
    showToast(sent ? t('인증 코드를 다시 보냈어요.') : t('인증 메일을 보내지 못했어요. 잠시 뒤 다시 시도해 주세요.'));
  };

  return (
    <KeyboardAvoidingWrapper>
      <View style={S.container}>
        <View style={S.inputBox}>
          <AppText variant="title">
            {t('이메일 인증')}
          </AppText>
          <TextInput
            style={S.inputField}
            placeholder={t('6자리 인증 코드')}
            placeholderTextColor={theme.placeholder}
            keyboardType="numeric"
            maxLength={6}
            onChangeText={text => {
              accountStore.setDigitCode(text);
              setError('');
            }}
          />
          {!!error && (
            <AppText style={S.errorText}>{error}</AppText>
          )}
          <TouchableOpacity onPress={resend} disabled={resending} style={S.resendButton}>
            <AppText style={S.resendText}>
              {resending ? t('보내는 중...') : t('인증 코드 다시 받기')}
            </AppText>
          </TouchableOpacity>
        </View>
        <View style={S.buttonBox}>
          <Button
            variant={isValid ? 'primary' : 'secondary'}
            disabled={!isValid || checking}
            onPress={confirm}>
            {checking ? t('확인 중...') : t('계속')}
          </Button>
        </View>
      </View>
    </KeyboardAvoidingWrapper>
  );
});
