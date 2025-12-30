import {TouchableOpacity, View, Text, TextInput, Alert, useColorScheme} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';

import {getStyles} from './Create.styles';
import {RootStackParamList} from '@/types/navigationTypes';
import {accountStore} from '@/stores/accountStore';
import {useEffect, useState} from 'react';
import {observer} from 'mobx-react-lite';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';
import {Colors} from '@/styles/colors';

export default observer(function Password() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const S = getStyles(colorScheme);
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const [check, setCheck] = useState('');
  const [isError, setIsError] = useState(false);

  const isValid = accountStore.password === check;

  useEffect(() => {
    setIsError(!isValid && check.length > 0);
  }, [accountStore.password, check]);

  return (
    <KeyboardAvoidingWrapper>
      <View style={S.container}>
        <View style={S.inputBox}>
          <Text style={S.textA}>choose a password</Text>
          <TextInput
            style={[S.inputField, isError && {borderColor: 'red'}]}
            placeholder="password"
            placeholderTextColor={theme.placeholder}
            secureTextEntry={true}
            keyboardType="default"
            onChangeText={text => accountStore.setPassword(text)}
          />
          <TextInput
            style={[S.inputField, isError && {borderColor: 'red'}]}
            placeholder="password check"
            placeholderTextColor={theme.placeholder}
            secureTextEntry={true}
            keyboardType="default"
            value={check}
            onChangeText={text => setCheck(text)}
          />
          {isError && (
            <Text style={{color: 'red', marginTop: 3}}>
              Passwords do not match
            </Text>
          )}
        </View>
        <View style={S.buttonBox}>
          <TouchableOpacity
            style={isValid ? S.buttonA : S.buttonB}
            disabled={!isValid}
            onPress={() => {
              if (accountStore.password.length < 8) {
                Alert.alert('your password must be of least 8 characters');
                return;
              }
              navigation.navigate('Name');
            }}>
            <Text style={isValid ? S.buttonTextA : S.buttonTextB}>
              Continue
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingWrapper>
  );
});
