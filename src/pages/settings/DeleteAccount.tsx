import React, {useState} from 'react';
import {View, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import {useNavigation, CommonActions} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {deleteAccount} from '@/apis';
import {accountStore} from '@/stores/accountStore';
import {postNotificationStore} from '@/stores/postNotificationStore';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';
import {getSettingsStyles} from './settings.styles';
import {Colors} from '@/styles/colors';
import {t} from '@/i18n';

const CONSEQUENCES = [
  t('프로필과 계정 정보가 비활성화됩니다.'),
  t('작성한 게시물과 반응, 친구 관계가 정리됩니다.'),
  t('탈퇴 후 30일 동안 계정이 보관되며, 이 기간 안에 다시 로그인하면 복구됩니다.'),
  t('30일이 지나면 계정이 완전히 삭제되어 복구할 수 없습니다.'),
];

const DeleteAccount = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const S = getSettingsStyles(colorScheme);
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const canSubmit = password.length > 0 && !submitting;

  const performDelete = async () => {
    setServerError('');
    setSubmitting(true);
    try {
      await deleteAccount(password);
      // 탈퇴 성공 → 로컬 세션 정리 후 홈으로 초기화
      postNotificationStore.disconnectSSE();
      await accountStore.logout();
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{name: 'Home'}],
        }),
      );
    } catch (error: any) {
      setSubmitting(false);
      const status = error?.response?.status;
      const message = error?.response?.data?.message;
      if (status === 400 || status === 401) {
        setServerError(message || t('비밀번호가 올바르지 않습니다.'));
      } else {
        setServerError(t('회원 탈퇴에 실패했습니다. 잠시 후 다시 시도해 주세요.'));
      }
    }
  };

  const confirmDelete = () => {
    if (!canSubmit) {
      return;
    }
    Alert.alert(
      t('정말 탈퇴하시겠어요?'),
      t('30일 안에 다시 로그인하면 복구할 수 있고, 30일이 지나면 계정과 데이터가 완전히 삭제됩니다.'),
      [
        {text: t('취소'), style: 'cancel'},
        {text: t('탈퇴하기'), style: 'destructive', onPress: performDelete},
      ],
    );
  };

  return (
    <KeyboardAvoidingWrapper>
      <ScrollView style={S.container} contentContainerStyle={S.content}>
        <View style={S.warnBody}>
          <AppText style={S.warnTitle}>{t('회원 탈퇴 전에 확인해 주세요')}</AppText>
          <View style={S.warnList}>
            {CONSEQUENCES.map((line, i) => (
              <View key={i} style={S.warnItem}>
                <AppText style={S.warnBullet}>{'•  '}</AppText>
                <AppText style={S.warnText}>{line}</AppText>
              </View>
            ))}
          </View>

          <AppText style={S.label}>{t('비밀번호 확인')}</AppText>
          <TextInput
            style={[S.input, serverError ? S.inputError : null]}
            placeholder={t('현재 비밀번호를 입력하세요')}
            placeholderTextColor={theme.placeholder}
            secureTextEntry
            value={password}
            onChangeText={text => {
              setPassword(text);
              setServerError('');
            }}
          />
          {serverError ? <AppText style={S.errorText}>{serverError}</AppText> : null}
        </View>

        <TouchableOpacity
          style={[S.destructiveButton, !canSubmit && S.primaryButtonDisabled]}
          disabled={!canSubmit}
          activeOpacity={0.8}
          onPress={confirmDelete}>
          {submitting ? (
            <ActivityIndicator color={theme.danger} />
          ) : (
            <AppText style={S.destructiveButtonText}>{t('회원 탈퇴')}</AppText>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingWrapper>
  );
};

export default DeleteAccount;
