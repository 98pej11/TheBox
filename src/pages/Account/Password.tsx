import {View, StyleSheet, useColorScheme} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {CheckCircle, CircleIcon} from 'phosphor-react-native';

import {getStyles} from './Create.styles';
import {RootStackParamList} from '@/types/navigationTypes';
import {accountStore} from '@/stores/accountStore';
import {useEffect, useState} from 'react';
import {observer} from 'mobx-react-lite';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';
import {Colors} from '@/styles/colors';
import {Button} from '@/components/Button';
import {AppText} from '@/components/AppText';
import {PasswordInput} from '@/components/PasswordInput';
import {t} from '@/i18n';

export default observer(function Password() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const S = getStyles(colorScheme);
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const [check, setCheck] = useState('');
  const [isError, setIsError] = useState(false);

  const password = accountStore.password;
  // 흔한 비밀번호·이름 유사 여부 등은 서버만 판단할 수 있어, 앱은 아래 조건까지만 확인한다
  const emailLocal = (accountStore.userInfo.email.split('@')[0] || '').toLowerCase();
  const rules = [
    {
      label: t('12자 이상'),
      ok: password.length >= 12,
    },
    {
      label: t('숫자로만 이루어지지 않음'),
      ok: password.length > 0 && !/^\d+$/.test(password),
    },
    {
      label: t('이메일(로그인 아이디)을 포함하지 않음'),
      ok:
        password.length > 0 &&
        (emailLocal.length === 0 ||
          !password.toLowerCase().includes(emailLocal)),
    },
  ];
  const allRulesOk = rules.every(rule => rule.ok);
  const isMatch = password === check;
  const isValid = allRulesOk && isMatch && check.length > 0;

  useEffect(() => {
    setIsError(!isMatch && check.length > 0);
  }, [isMatch, check]);

  return (
    <KeyboardAvoidingWrapper>
      <View style={S.container}>
        <View style={S.inputBox}>
          <AppText variant="title">{t('비밀번호를 정해 주세요')}</AppText>
          <PasswordInput
            containerStyle={[S.inputField, isError && {borderColor: theme.danger}]}
            placeholder={t('비밀번호')}
            placeholderTextColor={theme.placeholder}
            value={password}
            onChangeText={text => accountStore.setPassword(text)}
          />
          <View style={styles.ruleBox}>
            {rules.map(rule => (
              <View key={rule.label} style={styles.ruleRow}>
                {rule.ok ? (
                  <CheckCircle size={16} weight="fill" color={theme.brand} />
                ) : (
                  <CircleIcon size={16} color={theme.textSecondary} />
                )}
                <AppText
                  variant="body"
                  style={{color: rule.ok ? theme.text : theme.textSecondary}}>
                  {rule.label}
                </AppText>
              </View>
            ))}
          </View>
          <PasswordInput
            containerStyle={[S.inputField, isError && {borderColor: theme.danger}]}
            placeholder={t('비밀번호 확인')}
            placeholderTextColor={theme.placeholder}
            value={check}
            onChangeText={text => setCheck(text)}
          />
          {isError && (
            <AppText variant="body" style={{color: theme.danger, marginTop: 3}}>
              {t('비밀번호가 일치하지 않아요')}
            </AppText>
          )}
        </View>
        <View style={S.buttonBox}>
          <Button
            variant={isValid ? 'primary' : 'secondary'}
            disabled={!isValid}
            onPress={() => navigation.navigate('Name')}>
            {t('계속')}
          </Button>
        </View>
      </View>
    </KeyboardAvoidingWrapper>
  );
});

const styles = StyleSheet.create({
  ruleBox: {
    alignSelf: 'stretch',
    gap: 6,
    paddingHorizontal: 15,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
