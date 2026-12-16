import {View, TextInput, useColorScheme} from 'react-native';
import RNPickerSelect from 'react-native-picker-select';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';

import {getStyles} from './Create.styles';
import React, {useState} from 'react';
import {RootStackParamList} from '@/types/navigationTypes';
import {accountStore} from '@/stores/accountStore';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';
import {Colors} from '@/styles/colors';
import {Button} from '@/components/Button';
import {AppText} from '@/components/AppText';
import {t} from '@/i18n';

export default function PhoneNumber() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const S = getStyles(colorScheme);
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const [countryCode, setCountryCode] = useState('+82');

  return (
    <KeyboardAvoidingWrapper>
      <View style={S.container}>
        <View style={S.inputBox}>
          <AppText variant="title">{t('전화번호를 알려주세요')}</AppText>
          <View style={S.countryCodeBox}>
            <RNPickerSelect
              onValueChange={value => setCountryCode(value)}
              items={[
                {label: '+1', value: '+1'},
                {label: '+82', value: '+82'},
                {label: '+44', value: '+44'},
              ]}
              value={countryCode}
              style={{
                inputIOS: {...S.picker, color: theme.text},
                inputAndroid: {...S.picker, color: theme.text},
              }}
            />
            <TextInput
              placeholder={t('전화번호 또는 이메일')}
              placeholderTextColor={theme.placeholder}
              keyboardType="email-address"
              autoCapitalize="none"
              style={{color: theme.text, flex: 1}}
              onChangeText={text => accountStore.setLoginId(text)}
            />
          </View>
        </View>
        <View style={S.buttonBox}>
          <AppText
            variant="body"
            color="secondary"
            style={{textDecorationLine: 'underline'}}>
            {t('서비스 이용약관 및 정책')}
          </AppText>
          <Button
            variant="secondary"
            onPress={() => {
              navigation.navigate('Verification', {from: 'number'});
            }}>
            {t('계속')}
          </Button>
        </View>
      </View>
    </KeyboardAvoidingWrapper>
  );
}
