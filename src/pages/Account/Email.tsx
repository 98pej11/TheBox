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

export default function Email() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const S = getStyles(colorScheme);
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const [email, setEmail] = useState('');
  const [isValid, setIsValid] = useState(false);

  // 이메일 형식 검사 함수
  const validateEmail = (text: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(text);
  };

  // 입력값이 변경될 때마다 상태 업데이트 및 유효성 검사
  const handleEmailChange = (text: string) => {
    setEmail(text);
    setIsValid(validateEmail(text));
    accountStore.setLoginId(text); // store에도 저장
  };

  return (
    <KeyboardAvoidingWrapper>
      <View style={S.container}>
        <View style={S.inputBox}>
          <AppText variant="title">what's your email</AppText>
          <TextInput
            style={S.inputField}
            placeholder="Email"
            placeholderTextColor={theme.placeholder}
            keyboardType="email-address"
            autoCapitalize="none"
            onChangeText={handleEmailChange}
          />
        </View>
        <View style={S.buttonBox}>
          <AppText
            variant="body"
            color="secondary"
            style={{textDecorationLine: 'underline'}}>
            Terms of service and policy
          </AppText>
          <Button
            variant={isValid ? 'primary' : 'secondary'}
            disabled={!isValid}
            onPress={() => {
              accountStore.sendEmailCode();
              navigation.navigate('Verification', {from: 'email'});
            }}>
            Continue
          </Button>
        </View>
      </View>
    </KeyboardAvoidingWrapper>
  );
}
