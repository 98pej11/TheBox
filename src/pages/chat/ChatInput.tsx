import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Platform,
} from 'react-native';
import {observer} from 'mobx-react-lite';
import {chatStore} from '@/stores/chatStore';

interface ChatInputProps {
  messageText: string;
  isConnected: boolean;
  onChangeText: (text: string) => void;
  onSend: () => void;
  onCameraPress?: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = observer(
  ({messageText, isConnected, onChangeText, onSend, onCameraPress}) => {
    const hasReplyTarget = chatStore.replyTarget !== null;
    const hasEditTarget = chatStore.editTarget !== null;

    return (
      <View style={styles.inputContainer}>
        {/* 수정 대상 프리뷰 — 답글과 동시에 뜨지 않는다 */}
        {hasEditTarget && (
          <View style={styles.replyPreviewContainer}>
            <View style={styles.replyBar} />
            <View style={styles.replyContent}>
              <Text style={styles.replyLabel}>메시지 수정 중</Text>
              <Text style={styles.replyText} numberOfLines={1}>
                {chatStore.editTarget?.content}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => {
                chatStore.clearEditTarget();
                onChangeText('');
              }}>
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 답글 대상 프리뷰 */}
        {hasReplyTarget && (
          <View style={styles.replyPreviewContainer}>
            <View style={styles.replyBar} />
            <View style={styles.replyContent}>
              <Text style={styles.replyLabel}>답글 중</Text>
              <Text style={styles.replyText} numberOfLines={1}>
                {chatStore.replyTarget?.content}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => chatStore.clearReplyTarget()}>
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.messageInputRow}>
          <TouchableOpacity style={styles.cameraButton} onPress={onCameraPress}>
            <Text style={styles.cameraIcon}>+</Text>
          </TouchableOpacity>

          <View style={styles.textInputContainer}>
            <TextInput
              style={styles.textInput}
              placeholder="메시지를 입력하세요..."
              value={messageText}
              onChangeText={onChangeText}
              multiline
              placeholderTextColor="#999"
            />
          </View>

          <TouchableOpacity
            style={[
              styles.sendButton,
              (!messageText.trim() || !isConnected) &&
                styles.sendButtonDisabled,
            ]}
            onPress={onSend}
            disabled={!messageText.trim() || !isConnected}>
            <Text style={styles.sendIcon}>➤</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  inputContainer: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingHorizontal: 15,
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 40 : 12,
  },
  // 👇 추가: 답글 프리뷰 스타일
  replyPreviewContainer: {
    flexDirection: 'row',
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
    alignItems: 'center',
  },
  replyBar: {
    width: 3,
    height: '100%',
    backgroundColor: '#8426ee',
    borderRadius: 2,
    marginRight: 10,
  },
  replyContent: {
    flex: 1,
  },
  replyLabel: {
    fontSize: 11,
    color: '#8426ee',
    fontWeight: '600',
    marginBottom: 2,
  },
  replyText: {
    fontSize: 13,
    color: '#666',
  },
  closeButton: {
    padding: 5,
    marginLeft: 10,
  },
  closeIcon: {
    fontSize: 18,
    color: '#999',
  },
  messageInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cameraButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  cameraIcon: {
    fontSize: 24,
    color: '#666',
  },
  textInputContainer: {
    flex: 1,
    backgroundColor: '#f8f8f8',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    maxHeight: 100,
  },
  textInput: {
    fontSize: 16,
    color: '#000',
    maxHeight: 80,
    textAlignVertical: 'center',
    paddingTop: 0,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#8426ee',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
  },
  sendIcon: {
    fontSize: 20,
    color: '#fff',
  },
});
