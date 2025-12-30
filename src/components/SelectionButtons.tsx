import React from 'react';
import {View, TouchableOpacity, Text, StyleSheet, useColorScheme} from 'react-native';
import {friendsStore} from '@/stores/friendsStore';
import {Colors} from '@/styles/colors';
import CategoryIcon from '@/statics/icons/NewPost/category.svg';
import TagIcon from '@/statics/icons/NewPost/tag.svg';
import LocationIcon from '@/statics/icons/NewPost/location.svg';
import CategoryFillIcon from '@/statics/icons/NewPost/category_fill.svg';
import TagFillIcon from '@/statics/icons/NewPost/tag_fill.svg';
import LocationFillIcon from '@/statics/icons/NewPost/location_fill.svg';

interface SelectionButtonsProps {
  selectedItems: {
    category: string[];
    mention: number[];
    location: {locationName: string; latitude: number; longitude: number}[];
  };
  onOpenModal: (type: 'category' | 'mention' | 'location') => void;
}

export const SelectionButtons: React.FC<SelectionButtonsProps> = ({
  selectedItems,
  onOpenModal,
}) => {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  // 선택된 친구 ID들을 이름으로 변환
  const getSelectedFriendNames = (friendIds: number[]): string => {
    if (!friendIds || friendIds.length === 0) {
      return 'Mention';
    }

    const friendNames = friendIds
      .map(id => {
        const friend = friendsStore.friendList?.find(f => f.id === id);
        return friend ? friend.lastName + friend.firstName : `ID:${id}`;
      })
      .filter(name => name !== null);

    return friendNames.length > 0 ? friendNames.join(', ') : 'Mention';
  };

  // 카테고리 선택 여부 확인
  const isCategorySelected = selectedItems.category.length > 0;
  // 멘션 선택 여부 확인
  const isMentionSelected = selectedItems.mention.length > 0;
  // 위치 선택 여부 확인
  const isLocationSelected = selectedItems.location.length > 0;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.iconButton}
        onPress={() => onOpenModal('category')}>
        {isCategorySelected ? (
          <CategoryFillIcon width={18} height={18} color={theme.text} />
        ) : (
          <CategoryIcon width={18} height={18} color={theme.text} />
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.iconButton}
        onPress={() => onOpenModal('mention')}>
        {isMentionSelected ? (
          <TagFillIcon width={18} height={18} color={theme.text} />
        ) : (
          <TagIcon width={18} height={18} color={theme.text} />
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.iconButton}
        onPress={() => onOpenModal('location')}>
        {isLocationSelected ? (
          <LocationFillIcon width={18} height={18} color={theme.text} />
        ) : (
          <LocationIcon width={18} height={18} color={theme.text} />
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center', // 가운데 정렬로 변경
    alignItems: 'center',
    marginTop: 10,
  },
  iconButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingBottom: 20,
  },
  // iconLabel: {
  //   fontSize: 13,
  //   color: '#4b4b4b',
  // },
});
