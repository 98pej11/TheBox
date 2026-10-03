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

export default function PhoneNumber() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const S = getStyles(colorScheme);
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+82');

  return (
    <KeyboardAvoidingWrapper>
      <View style={S.container}>
        <View style={S.inputBox}>
          <AppText variant="title">what's your number</AppText>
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
              placeholder="Number or Email"
              placeholderTextColor={theme.placeholder}
              keyboardType="email-address"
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
            Terms of service and policy
          </AppText>
          <Button
            variant="secondary"
            onPress={() => {
              navigation.navigate('Verification', {from: 'number'});
            }}>
            Continue
          </Button>
        </View>
      </View>
    </KeyboardAvoidingWrapper>
  );
}
