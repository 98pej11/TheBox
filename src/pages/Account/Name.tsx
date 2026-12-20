import {View, TextInput, useColorScheme} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';

import {getStyles} from './Create.styles';
import {RootStackParamList} from '@/types/navigationTypes';
import {accountStore} from '@/stores/accountStore';
import {observer} from 'mobx-react-lite';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';
import {Colors} from '@/styles/colors';
import {Button} from '@/components/Button';
import {AppText} from '@/components/AppText';
import {t} from '@/i18n';

export default observer(function Name() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const S = getStyles(colorScheme);
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const isValid =
    accountStore.userInfo.firstName && accountStore.userInfo.lastName;

  return (
    <KeyboardAvoidingWrapper>
      <View style={S.container}>
        <View style={S.inputBox}>
          <AppText variant="title">{t('이름을 알려주세요')}</AppText>
          <TextInput
            style={S.inputField}
            placeholder={t('이름')}
            placeholderTextColor={theme.placeholder}
            keyboardType="default"
            value={accountStore.userInfo.firstName}
            onChangeText={text => (accountStore.userInfo.firstName = text)}
          />
          <TextInput
            style={S.inputField}
            placeholder={t('성')}
            placeholderTextColor={theme.placeholder}
            keyboardType="default"
            value={accountStore.userInfo.lastName}
            onChangeText={text => (accountStore.userInfo.lastName = text)}
          />
        </View>
        <View style={S.buttonBox}>
          <Button
            variant={isValid ? 'primary' : 'secondary'}
            disabled={!isValid}
            onPress={() => {
              navigation.navigate('Birthday');
            }}>
            {t('계속')}
          </Button>
        </View>
      </View>
    </KeyboardAvoidingWrapper>
  );
});
