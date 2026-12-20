import React, {useState} from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StyleProp,
  ViewStyle,
  TextInputProps,
  useColorScheme,
} from 'react-native';
import {Eye, EyeSlash} from 'phosphor-react-native';
import {Colors} from '@/styles/colors';
import {t} from '@/i18n';

interface PasswordInputProps
  extends Omit<TextInputProps, 'secureTextEntry' | 'style'> {
  // 기존 화면의 inputField 스타일(테두리·배경·높이)을 그대로 받아 입힌다
  containerStyle?: StyleProp<ViewStyle>;
}

// 눈 아이콘으로 비밀번호를 보이게/가리게 토글할 수 있는 입력창
export function PasswordInput({containerStyle, ...inputProps}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  return (
    <View style={[containerStyle, styles.row]}>
      <TextInput
        style={[styles.input, {color: theme.text}]}
        secureTextEntry={!visible}
        keyboardType="default"
        {...inputProps}
      />
      <TouchableOpacity
        onPress={() => setVisible(v => !v)}
        hitSlop={{top: 12, bottom: 12, left: 12, right: 12}}
        accessibilityRole="button"
        accessibilityLabel={visible ? t('비밀번호 가리기') : t('비밀번호 보기')}>
        {visible ? (
          <EyeSlash size={20} color={theme.textSecondary} />
        ) : (
          <Eye size={20} color={theme.textSecondary} />
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    padding: 0,
    marginRight: 8,
  },
});
