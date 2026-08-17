import React from 'react';
import {View, Text, TouchableOpacity, Image, StyleSheet} from 'react-native';
import {MaterialCommunityIcons} from '@expo/vector-icons';
import {ChatRoomResponse} from '@/types/chat';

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
  return (
    <View style={styles.header}>
      <TouchableOpacity style={styles.backButton} onPress={onBackPress}>
        <Text style={styles.backIcon}>‹</Text>
      </TouchableOpacity>

      <View style={styles.headerCenter}>
        {chatRoom?.userSummary.profileImageUrl ? (
          <Image
            source={{uri: chatRoom.userSummary.profileImageUrl}}
            style={styles.headerProfileImage}
          />
        ) : (
          <View style={styles.defaultHeaderProfile}>
            <Text style={styles.headerProfileInitial}>
              {chatRoom?.userSummary.firstName?.charAt(0).toUpperCase() || 'U'}
            </Text>
          </View>
        )}
        <View>
          <Text style={styles.headerTitle}>
            {chatRoom
              ? `${chatRoom.userSummary.lastName} ${chatRoom.userSummary.firstName}`
              : '채팅'}
          </Text>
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
            color="#000"
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: '#fff',
  },
  backButton: {
    padding: 8,
  },
  backIcon: {
    fontSize: 32,
    fontWeight: '300',
    color: '#000',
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
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  headerProfileInitial: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  pokeButton: {
    padding: 8,
  },
});
