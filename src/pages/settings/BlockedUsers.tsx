import React, {useEffect, useState} from 'react';
import {View, FlatList, TouchableOpacity, StyleSheet, Alert, RefreshControl, useColorScheme} from 'react-native';
import {AppText} from '@/components/AppText';
import {Avatar} from '@/components/Avatar';
import {SkeletonList} from '@/components/Skeleton';
import {EmptyState} from '@/components/EmptyState';
import {getBlocks, deleteBlock, getChatRooms, leaveChatRoom, BlockedUser} from '@/apis';
import {Colors} from '@/styles/colors';
import {formatFullName} from '@/utils/nameUtils';
import {showToast} from '@/stores/toastStore';
import {t} from '@/i18n';

// 이미 해제된 기록(404 BLOCK_NOT_FOUND)은 원하던 결과와 같으니 성공으로 본다
const unblock = (userId: number) =>
  deleteBlock(userId).catch(e => {
    if (e?.response?.data?.code !== 'BLOCK_NOT_FOUND') throw e;
  });

// 마이페이지 오른쪽 위 메뉴 > 사용자 차단 관리. "차단 해제"와 "완전 삭제"의 차이는 그 사람과의 채팅방을 남기는지뿐
export default function BlockedUsers() {
  const theme = useColorScheme() === 'dark' ? Colors.dark : Colors.light;
  const [users, setUsers] = useState<BlockedUser[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = async () => {
    try {
      setUsers(await getBlocks());
      setLoadFailed(false);
    } catch {
      setLoadFailed(true);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const removeRow = (userId: number) =>
    setUsers(prev => prev?.filter(u => u.userId !== userId) ?? null);

  const run = async (userId: number, action: () => Promise<void>, done: string, failed: string) => {
    setBusyId(userId);
    try {
      await action();
      removeRow(userId);
      showToast(done);
    } catch {
      showToast(failed);
    } finally {
      setBusyId(null);
    }
  };

  const confirmUnblock = (user: BlockedUser) =>
    Alert.alert(
      t('차단 해제'),
      t('해제해도 친구로 돌아가지 않아요. 다시 친구가 되려면 초대 링크가 필요해요.'),
      [
        {text: t('취소'), style: 'cancel'},
        {
          text: t('해제'),
          onPress: () =>
            run(user.userId, () => unblock(user.userId), t('차단을 해제했어요.'), t('차단을 해제하지 못했어요.')),
        },
      ],
    );

  const confirmRemove = (user: BlockedUser) =>
    Alert.alert(
      t('완전 삭제'),
      t('차단 기록을 지우고, 이 사람과의 채팅방도 내 목록에서 나가요. 다시 친구가 되면 대화가 되살아나요.'),
      [
        {text: t('취소'), style: 'cancel'},
        {
          text: t('삭제'),
          style: 'destructive',
          onPress: () =>
            run(
              user.userId,
              async () => {
                await unblock(user.userId);
                const room = (await getChatRooms()).find(r => r.userSummary.userId === user.userId);
                if (room) await leaveChatRoom(room.chatRoomId);
              },
              t('삭제했어요.'),
              t('삭제하지 못했어요. 잠시 후 다시 시도해 주세요.'),
            ),
        },
      ],
    );

  const renderItem = ({item}: {item: BlockedUser}) => {
    const busy = busyId === item.userId;
    return (
      <View style={styles.row}>
        <Avatar uri={item.imageUrl || null} size={44} />
        <AppText style={[styles.name, {color: theme.text}]} numberOfLines={1}>
          {formatFullName(item)}
        </AppText>
        <TouchableOpacity
          style={[styles.pill, {backgroundColor: theme.elevated}, busy && styles.disabled]}
          disabled={busy}
          onPress={() => confirmUnblock(item)}>
          <AppText style={[styles.pillText, {color: theme.text}]}>{t('차단 해제')}</AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.pill, {backgroundColor: theme.elevated}, busy && styles.disabled]}
          disabled={busy}
          onPress={() => confirmRemove(item)}>
          <AppText style={[styles.pillText, {color: theme.danger}]}>{t('완전 삭제')}</AppText>
        </TouchableOpacity>
      </View>
    );
  };

  if (users === null && !loadFailed) {
    return (
      <View style={[styles.container, {backgroundColor: theme.background}]}>
        <SkeletonList rows={4} avatarSize={44} />
      </View>
    );
  }

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      <FlatList
        data={users ?? []}
        renderItem={renderItem}
        keyExtractor={item => item.userId.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={theme.text} />
        }
        ListEmptyComponent={
          loadFailed ? (
            <EmptyState
              title={t('차단한 회원을 불러오지 못했어요')}
              description={t('인터넷 연결을 확인하고 다시 시도해 주세요.')}
              actionLabel={t('다시 시도')}
              onAction={load}
            />
          ) : (
            <EmptyState title={t('차단한 회원이 없어요')} />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
    paddingVertical: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 8,
  },
  name: {
    flex: 1,
    fontSize: 16,
    marginLeft: 4,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.5,
  },
});
