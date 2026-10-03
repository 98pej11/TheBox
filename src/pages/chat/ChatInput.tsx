import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Platform,
  useColorScheme,
} from 'react-native';
import {observer} from 'mobx-react-lite';
import {chatStore} from '@/stores/chatStore';
import {Colors} from '@/styles/colors';

interface ChatInputProps {
  messageText: string;
  isConnected: boolean;
  onChangeText: (text: string) => void;
  onSend: () => void;
  onCameraPress?: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = observer(
  ({messageText, isConnected, onChangeText, onSend, onCameraPress}) => {
    const colorScheme = useColorScheme();
    const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
    const hasReplyTarget = chatStore.replyTarget !== null;
    const hasEditTarget = chatStore.editTarget !== null;

    return (
      <View
        style={[
          styles.inputContainer,
          {backgroundColor: theme.background, borderTopColor: theme.border},
        ]}>
        {/* 수정 대상 프리뷰 — 답글과 동시에 뜨지 않는다 */}
        {hasEditTarget && (
          <View
            style={[
              styles.replyPreviewContainer,
              {backgroundColor: theme.inputBackground},
            ]}>
            <View style={[styles.replyBar, {backgroundColor: theme.brand}]} />
            <View style={styles.replyContent}>
              <Text style={[styles.replyLabel, {color: theme.brand}]}>
                메시지 수정 중
              </Text>
              <Text
                style={[styles.replyText, {color: theme.textSecondary}]}
                numberOfLines={1}>
                {chatStore.editTarget?.content}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => {
                chatStore.clearEditTarget();
                onChangeText('');
              }}>
              <Text style={[styles.closeIcon, {color: theme.textSecondary}]}>
                ✕
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 답글 대상 프리뷰 */}
        {hasReplyTarget && (
          <View
            style={[
              styles.replyPreviewContainer,
              {backgroundColor: theme.inputBackground},
            ]}>
            <View style={styles.replyBar} />
            <View style={styles.replyContent}>
              <Text style={[styles.replyLabel, {color: theme.brand}]}>답글 중</Text>
              <Text
                style={[styles.replyText, {color: theme.textSecondary}]}
                numberOfLines={1}>
                {chatStore.replyTarget?.content}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => chatStore.clearReplyTarget()}>
              <Text style={[styles.closeIcon, {color: theme.textSecondary}]}>
                ✕
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.messageInputRow}>
          <TouchableOpacity
            style={[
              styles.cameraButton,
              {backgroundColor: theme.inputBackground},
            ]}
            onPress={onCameraPress}>
            <Text style={[styles.cameraIcon, {color: theme.textSecondary}]}>
              +
            </Text>
          </TouchableOpacity>

          <View
            style={[
              styles.textInputContainer,
              {backgroundColor: theme.inputBackground},
            ]}>
            <TextInput
              style={[styles.textInput, {color: theme.text}]}
              placeholder="메시지를 입력하세요..."
              value={messageText}
              onChangeText={onChangeText}
              multiline
              placeholderTextColor={theme.placeholder}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.sendButton,
              {backgroundColor: theme.brand},
              // 비활성 회색은 라이트/다크에서 각각 배경에 묻히지 않아야 한다
              (!messageText.trim() || !isConnected) && {
                backgroundColor: theme.inputBorder,
              },
            ]}
            onPress={onSend}
            disabled={!messageText.trim() || !isConnected}>
            <Text style={[styles.sendIcon, {color: theme.onBrand}]}>➤</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  },
);

// 색상은 전부 theme에서 런타임 주입 — Dusk는 brand가 라이트/다크에서 다르므로 고정색을 두지 않는다
const styles = StyleSheet.create({
  inputContainer: {
    borderTopWidth: 1,
    paddingHorizontal: 15,
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 40 : 12,
  },
  // 👇 추가: 답글 프리뷰 스타일
  replyPreviewContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
    alignItems: 'center',
  },
  replyBar: {
    width: 3,
    height: '100%',
    borderRadius: 2,
    marginRight: 10,
  },
  replyContent: {
    flex: 1,
  },
  replyLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 2,
  },
  replyText: {
    fontSize: 13,
  },
  closeButton: {
    padding: 5,
    marginLeft: 10,
  },
  closeIcon: {
    fontSize: 18,
  },
  messageInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cameraButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  cameraIcon: {
    fontSize: 24,
  },
  textInputContainer: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    maxHeight: 100,
  },
  textInput: {
    fontSize: 16,
    maxHeight: 80,
    textAlignVertical: 'center',
    paddingTop: 0,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendIcon: {
    fontSize: 20,
  },
});
