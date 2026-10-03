import React from 'react';
import {View, TouchableOpacity, Image, StyleSheet, useColorScheme, } from 'react-native';
import {AppText} from '@/components/AppText';
import {MaterialCommunityIcons} from '@expo/vector-icons';
import {ChatRoomResponse} from '@/types/chat';
import {Colors} from '@/styles/colors';
import {formatFullName} from '@/utils/nameUtils';

interface ChatHeaderProps {
  chatRoom: ChatRoomResponse | null;
  onBackPress: () => void;
  onPokePress?: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  chatRoom,
  onBackPress,
  onPokePress,
}) => {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  return (
    <View
      style={[
        styles.header,
        {backgroundColor: theme.background, borderBottomColor: theme.border},
      ]}>
      <TouchableOpacity style={styles.backButton} onPress={onBackPress}>
        <AppText style={[styles.backIcon, {color: theme.text}]}>‹</AppText>
      </TouchableOpacity>

      <View style={styles.headerCenter}>
        {chatRoom?.userSummary.profileImageUrl ? (
          <Image
            source={{uri: chatRoom.userSummary.profileImageUrl}}
            style={styles.headerProfileImage}
          />
        ) : (
          <View
            style={[
              styles.defaultHeaderProfile,
              {backgroundColor: theme.inputBackground},
            ]}>
            <AppText
              style={[
                styles.headerProfileInitial,
                {color: theme.textSecondary},
              ]}>
              {chatRoom?.userSummary.firstName?.charAt(0).toUpperCase() || 'U'}
            </AppText>
          </View>
        )}
        <View>
          <AppText style={[styles.headerTitle, {color: theme.text}]}>
            {chatRoom
              ? formatFullName(chatRoom.userSummary)
              : '채팅'}
          </AppText>
        </View>
      </View>

      {onPokePress && (
        <TouchableOpacity
          style={styles.pokeButton}
          activeOpacity={0.6}
          onPress={onPokePress}>
          <MaterialCommunityIcons
            name="hand-pointing-right"
            size={24}
            color={theme.text}
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

// 색상은 theme에서 런타임으로 주입한다 — 여기엔 레이아웃만 둔다
const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 8,
  },
  backIcon: {
    fontSize: 32,
    fontWeight: '300',
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
  },
  headerProfileImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 10,
  },
  defaultHeaderProfile: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  headerProfileInitial: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  pokeButton: {
    padding: 8,
  },
});
