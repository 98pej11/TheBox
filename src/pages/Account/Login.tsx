import {
  TouchableOpacity,
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  useColorScheme,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {accountStore} from '@/stores/accountStore';
import {RootStackParamList} from '@/types/navigationTypes';
import {observer} from 'mobx-react-lite';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';
import {Colors} from '@/styles/colors';

export default observer(function Login() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const handleIdChange = (value: string) => {
    accountStore.loginId = value;
  };

  const handlePasswordChange = (value: string) => {
    accountStore.password = value;
  };

  const handleLogin = async () => {
    if (!accountStore.loginId || !accountStore.password) {
      Alert.alert('입력 오류', '이메일과 비밀번호를 입력해주세요.');
      return;
    }

    try {
      await accountStore.setLogin();
      navigation.navigate('MyFeed');
    } catch (error) {
      Alert.alert(
        '로그인 실패',
        '이메일 또는 비밀번호가 올바르지 않습니다.\n다시 입력해주세요.',
      );
    }
  };

  return (
    <KeyboardAvoidingWrapper>
      <View style={styles.content}>
        <View style={styles.inputBox}>
          <TextInput
            style={[
              styles.inputField,
              {
                backgroundColor: theme.inputBackground,
                borderColor: theme.inputBorder,
                color: theme.text,
              },
            ]}
            placeholder="Number or Email"
            placeholderTextColor={theme.placeholder}
            keyboardType="email-address"
            value={accountStore.loginId}
            onChangeText={handleIdChange}
          />
          <TextInput
            style={[
              styles.inputField,
              {
                backgroundColor: theme.inputBackground,
                borderColor: theme.inputBorder,
                color: theme.text,
              },
            ]}
            placeholder="Password"
            placeholderTextColor={theme.placeholder}
            secureTextEntry={true}
            value={accountStore.password}
            onChangeText={handlePasswordChange}
          />
        </View>

        <TouchableOpacity
          style={styles.findPasswordButton}
          onPress={() => navigation.navigate('FindPassword')}>
          <Text style={[styles.findPasswordText, {color: theme.textSecondary}]}>
            비밀번호를 잊으셨나요?
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.buttonBox}>
        <TouchableOpacity
          style={[
            styles.buttonB,
            {
              backgroundColor: theme.buttonSecondary,
              borderColor: theme.buttonSecondaryBorder,
            },
          ]}
          onPress={handleLogin}>
          <Text style={[styles.buttonTextB, {color: theme.buttonTextSecondary}]}>
            Continue
          </Text>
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
  findPasswordButton: {
    alignSelf: 'center',
    marginTop: 12,
  },
  findPasswordText: {
    fontSize: 13,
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
  buttonTextA: {
    color: 'white',
    fontSize: 16,
  },
  buttonTextB: {
    fontSize: 16,
  },
});
