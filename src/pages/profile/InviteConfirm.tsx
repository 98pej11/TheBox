import React, {useEffect, useState} from 'react';
import {View, StyleSheet, ActivityIndicator, Alert, useColorScheme} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {AppText} from '@/components/AppText';
import {Avatar} from '@/components/Avatar';
import {Button} from '@/components/Button';
import {Colors} from '@/styles/colors';
import {RootStackParamList} from '@/types/navigationTypes';
import {getInvitePreview, postAddFriend, InvitePreview} from '@/apis';
import {formatFullName} from '@/utils/nameUtils';
import {showToast} from '@/stores/toastStore';
import {accountStore} from '@/stores/accountStore';
import {t} from '@/i18n';

// 내가 차단한 사람의 링크면 409 BLOCKED_MEMBER (나를 차단한 사람의 링크는 일반 "유효하지 않은 링크"로 온다)
const BLOCKED_MESSAGE = t('차단한 회원이에요. 계정 관리 > 사용자 차단 관리에서 해제한 뒤 다시 시도하세요.');
const isBlockedMember = (e: any) => e?.response?.data?.code === 'BLOCKED_MEMBER';

// 이미 친구인 사람의 링크면 409 ALREADY_FRIENDS (미리보기와 친구 추가 모두)
const ALREADY_FRIENDS_MESSAGE = t('이미 친구예요.');
const isAlreadyFriends = (e: any) => e?.response?.data?.code === 'ALREADY_FRIENDS';

// 초대 링크·QR로 들어오면 초대한 사람을 먼저 보여주고, "추가"를 눌러야만 친구가 된다
export default function InviteConfirm() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const {token} = useRoute<RouteProp<RootStackParamList, 'InviteConfirm'>>().params;
  const theme = useColorScheme() === 'dark' ? Colors.dark : Colors.light;

  const [preview, setPreview] = useState<InvitePreview | null>(null);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!accountStore.isLoggedIn) {
      setError(t('로그인한 뒤 초대 링크를 다시 열어 주세요.'));
      return;
    }
    getInvitePreview(token)
      .then(setPreview)
      .catch(e => {
        const server = e?.response?.data?.error;
        if (isBlockedMember(e)) {
          setError(BLOCKED_MESSAGE);
        } else if (isAlreadyFriends(e)) {
          setError(ALREADY_FRIENDS_MESSAGE);
        } else if (server === 'Cannot add yourself as a friend') {
          setError(t('내 초대 링크예요. 친구에게 보내 주세요.'));
        } else if (server === 'Invalid invite token') {
          setError(t('초대 링크가 만료됐거나 올바르지 않아요. 친구에게 새 링크를 받아 주세요.'));
        } else {
          setError(t('초대 정보를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.'));
        }
      });
  }, [token]);

  // 앱이 링크로 처음 켜졌으면 돌아갈 화면이 없으므로 첫 화면으로 보낸다
  const close = () =>
    navigation.canGoBack()
      ? navigation.goBack()
      : navigation.replace(accountStore.isLoggedIn ? 'MyFeed' : 'Home');

  const add = async () => {
    setAdding(true);
    try {
      const result = await postAddFriend(token);
      navigation.replace('FriendFeed', {id: result.data.friend.id});
      showToast(t('친구가 됐어요!'));
    } catch (e: any) {
      setAdding(false);
      Alert.alert(
        t('친구 추가'),
        isBlockedMember(e)
          ? BLOCKED_MESSAGE
          : isAlreadyFriends(e)
          ? ALREADY_FRIENDS_MESSAGE
          : e?.response?.data?.error || t('친구를 추가하지 못했어요.'),
      );
    }
  };

  const name = formatFullName(preview);

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      {!preview && !error ? (
        <ActivityIndicator color={theme.text} />
      ) : error ? (
        <>
          <AppText style={[styles.desc, {color: theme.text}]}>{error}</AppText>
          <Button style={styles.button} onPress={close}>
            {t('닫기')}
          </Button>
        </>
      ) : (
        <>
          <Avatar uri={preview?.imageUrl} size={96} />
          <AppText variant="title" style={[styles.name, {color: theme.text}]}>
            {name || t('친구 초대')}
          </AppText>
          <AppText style={[styles.desc, {color: theme.textSecondary}]}>
            {t('친구가 되면 서로의 게시물을 볼 수 있어요.')}
          </AppText>
          <Button style={styles.button} onPress={add} disabled={adding}>
            {adding ? t('추가 중...') : t('친구 추가')}
          </Button>
          <Button
            style={styles.button}
            variant="secondary"
            onPress={close}
            disabled={adding}>
            {t('취소')}
          </Button>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  name: {marginTop: 8},
  desc: {textAlign: 'center', marginBottom: 12},
  button: {alignSelf: 'stretch'},
});
