import {
  TouchableOpacity,
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  useColorScheme,
} from 'react-native';
import {useState} from 'react';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';
import {Colors} from '@/styles/colors';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function FindPassword() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const [email, setEmail] = useState('');

  const handleSubmit = () => {
    if (!email) {
      Alert.alert('입력 오류', '가입한 이메일을 입력해주세요.');
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      Alert.alert('입력 오류', '올바른 이메일 형식이 아닙니다.');
      return;
    }

    // TODO: 백엔드 비밀번호 재설정 API 연동 (API 준비되면 교체)
    Alert.alert(
      '준비 중인 기능입니다',
      '비밀번호 재설정 기능은 곧 제공될 예정입니다.',
    );
  };

  return (
    <KeyboardAvoidingWrapper>
      <View style={styles.content}>
        <Text style={[styles.description, {color: theme.textSecondary}]}>
          가입하신 이메일 주소를 입력하시면{'\n'}비밀번호 재설정 안내를
          보내드릴게요.
        </Text>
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
            placeholder="가입한 이메일"
            placeholderTextColor={theme.placeholder}
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
        </View>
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
          onPress={handleSubmit}>
          <Text style={[styles.buttonTextB, {color: theme.buttonTextSecondary}]}>
            재설정 안내 받기
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 70,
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
  buttonTextB: {
    fontSize: 16,
  },
});
