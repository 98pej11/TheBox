import {
  TouchableOpacity,
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {useState} from 'react';
import {accountStore} from '@/stores/accountStore';
import {RootStackParamList} from '@/types/navigationTypes';
import {observer} from 'mobx-react-lite';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';

export default observer(function Login() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  const handleIdChange = (value: string) => {
    accountStore.loginId = value;
  };

  const handlePasswordChange = (value: string) => {
    accountStore.password = value;
  };

  const handleLogin = async () => {
    try {
      await accountStore.setLogin();
      navigation.navigate('MyFeed');
    } catch (error) {
      console.log('로그인 오류:', error);
      Alert.alert('오류', '로그인 중 오류가 발생했습니다.');
    }
  };

  return (
    <KeyboardAvoidingWrapper>
      <View style={styles.content}>
        <View style={styles.inputBox}>
          <TextInput
            style={styles.inputField}
            placeholder="Number or Email"
            keyboardType="email-address"
            value={accountStore.loginId}
            onChangeText={handleIdChange}
          />
          <TextInput
            style={styles.inputField}
            placeholder="Password"
            secureTextEntry={true}
            value={accountStore.password}
            onChangeText={handlePasswordChange}
          />
        </View>
      </View>

      <View style={styles.buttonBox}>
        <TouchableOpacity style={styles.buttonB} onPress={handleLogin}>
          <Text style={styles.buttonTextB}>Continue</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingWrapper>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    backgroundColor: '#F2F2F7',
    borderColor: '#CDCCCC',
    borderWidth: 1,
    height: 50,
    padding: 15,
    marginBottom: 10,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonB: {
    backgroundColor: '#fff',
    borderColor: '#cdcbcb',
    borderWidth: 1,
    height: 50,
    padding: 10,
    marginBottom: 10,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonTextA: {
    color: 'white',
    fontSize: 16,
  },
  buttonTextB: {
    color: '#797979',
    fontSize: 16,
  },
});
