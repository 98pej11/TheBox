import {View, TextInput, useColorScheme} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';

import {getStyles} from './Create.styles';
import {RootStackParamList} from '@/types/navigationTypes';
import {accountStore} from '@/stores/accountStore';
import {useState} from 'react';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';
import {Colors} from '@/styles/colors';
import {Button} from '@/components/Button';
import {AppText} from '@/components/AppText';
import {t} from '@/i18n';
import {TermsNotice} from '@/components/TermsNotice';
import {showToast} from '@/stores/toastStore';

export default function Email() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const S = getStyles(colorScheme);
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const [isValid, setIsValid] = useState(false);
  const [sending, setSending] = useState(false);

  // 이메일 형식 검사 함수
  const validateEmail = (text: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(text);
  };

  // 입력값이 변경될 때마다 상태 업데이트 및 유효성 검사
  const handleEmailChange = (text: string) => {
    setIsValid(validateEmail(text));
    accountStore.setLoginId(text); // store에도 저장
  };

  return (
    <KeyboardAvoidingWrapper>
      <View style={S.container}>
        <View style={S.inputBox}>
          <AppText variant="title">{t('이메일을 알려주세요')}</AppText>
          <TextInput
            style={S.inputField}
            placeholder={t('이메일')}
            placeholderTextColor={theme.placeholder}
            keyboardType="email-address"
            autoCapitalize="none"
            onChangeText={handleEmailChange}
          />
        </View>
        <View style={S.buttonBox}>
          <TermsNotice />
          <Button
            variant={isValid ? 'primary' : 'secondary'}
            disabled={!isValid || sending}
            onPress={async () => {
              setSending(true);
              const sent = await accountStore.sendEmailCode();
              setSending(false);
              if (!sent) {
                showToast(t('인증 메일을 보내지 못했어요. 이메일을 확인하고 다시 시도해 주세요.'));
                return;
              }
              accountStore.setDigitCode('');
              navigation.navigate('Verification', {from: 'email'});
            }}>
            {sending ? t('보내는 중...') : t('계속')}
          </Button>
        </View>
      </View>
    </KeyboardAvoidingWrapper>
  );
}
