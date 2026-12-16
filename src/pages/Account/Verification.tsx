import {View, TextInput, useColorScheme} from 'react-native';
import {RouteProp, useNavigation, useRoute} from '@react-navigation/native';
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

export default observer(function Verification() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Verification'>>();
  const colorScheme = useColorScheme();
  const S = getStyles(colorScheme);
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const from = route.params?.from;

  const isValid = accountStore.digitCode.length === 6;

  return (
    <KeyboardAvoidingWrapper>
      <View style={S.container}>
        <View style={S.inputBox}>
          <AppText variant="title">
            {from === 'email' ? t('이메일 인증') : t('전화번호 인증')}
          </AppText>
          <TextInput
            style={S.inputField}
            placeholder={t('6자리 인증 코드')}
            placeholderTextColor={theme.placeholder}
            keyboardType="numeric"
            maxLength={6}
            onChangeText={text => accountStore.setDigitCode(text)}
          />
        </View>
        <View style={S.buttonBox}>
          <Button
            variant={isValid ? 'primary' : 'secondary'}
            onPress={() => {
              postEmailVerification(
                accountStore.userInfo.email,
                accountStore.digitCode,
              );
              if (from === 'email') {
                navigation.navigate('Password');
              } else if (from === 'number') {
                navigation.navigate('Email');
              }
            }}>
            {t('계속')}
          </Button>
        </View>
      </View>
    </KeyboardAvoidingWrapper>
  );
});
