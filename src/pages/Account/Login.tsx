import {
  TouchableOpacity,
  View,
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
import {Button} from '@/components/Button';
import {AppText} from '@/components/AppText';
import {PasswordInput} from '@/components/PasswordInput';

export default observer(function Login() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const handleIdChange = (value: string) => {
    accountStore.setLoginId(value);
  };

  const handlePasswordChange = (value: string) => {
    accountStore.setPassword(value);
  };

  const handleLogin = async () => {
    if (!accountStore.loginId || !accountStore.password) {
      Alert.alert('입력 오류', '이메일과 비밀번호를 입력해주세요.');
      return;
    }

    try {
      await accountStore.setLogin();
      navigation.navigate('MyFeed');
      if (accountStore.accountRestored) {
        Alert.alert(
          '계정이 복구되었어요',
          '탈퇴 후 30일 안에 다시 로그인해서 계정이 그대로 복구되었습니다.',
        );
      }
    } catch (error: any) {
      const status = error?.response?.status;
      if (!error?.response) {
        // 타임아웃·네트워크 끊김·서버 꺼짐(02:00~09:00)은 응답 자체가 없다
        Alert.alert('연결 실패', '인터넷 연결을 확인해 주세요.');
      } else if (status >= 500) {
        Alert.alert(
          '서버 오류',
          '서버에 문제가 있어요.\n잠시 뒤에 다시 시도해 주세요.',
        );
      } else if (status === 429) {
        Alert.alert(
          '로그인 시도 제한',
          '시도한 횟수가 많아요.\n잠시 뒤에 다시 해 주세요.',
        );
      } else if (status === 400 || status === 401) {
        // 서버가 보안상 아이디 없음/비밀번호 틀림을 같은 응답으로 준다
        Alert.alert(
          '로그인 실패',
          '이메일 또는 비밀번호가 올바르지 않습니다.\n다시 입력해주세요.',
        );
      } else {
        // 계정 비활성화·잠김 등은 이유 코드가 아직 없어 서버 문구를 그대로 보여준다
        Alert.alert(
          '로그인 실패',
          error.response.data?.message ||
            '이메일 또는 비밀번호가 올바르지 않습니다.\n다시 입력해주세요.',
        );
      }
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
            autoCapitalize="none"
            value={accountStore.loginId}
            onChangeText={handleIdChange}
          />
          <PasswordInput
            containerStyle={[
              styles.inputField,
              {
                backgroundColor: theme.inputBackground,
                borderColor: theme.inputBorder,
              },
            ]}
            placeholder="Password"
            placeholderTextColor={theme.placeholder}
            value={accountStore.password}
            onChangeText={handlePasswordChange}
            // 키보드 return 키로 바로 로그인한다
            returnKeyType="go"
            onSubmitEditing={handleLogin}
          />
        </View>

        <TouchableOpacity
          style={styles.findPasswordButton}
          onPress={() => navigation.navigate('FindPassword')}>
          <AppText variant="body" color="secondary">
            비밀번호를 잊으셨나요?
          </AppText>
        </TouchableOpacity>
      </View>

      <View style={styles.buttonBox}>
        <Button variant="secondary" onPress={handleLogin}>
          Continue
        </Button>
      </View>
    </KeyboardAvoidingWrapper>
  );
});

const styles = StyleSheet.create({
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
});
