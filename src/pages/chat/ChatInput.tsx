import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Platform,
} from 'react-native';

interface ChatInputProps {
  messageText: string;
  isConnected: boolean;
  isEditing: boolean;
  onChangeText: (text: string) => void;
  onSend: () => void;
  onCameraPress?: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  messageText,
  isConnected,
  isEditing,
  onChangeText,
  onSend,
  onCameraPress,
}) => {
  return (
    <View style={styles.inputContainer}>
      <View style={styles.messageInputRow}>
        <TouchableOpacity style={styles.cameraButton} onPress={onCameraPress}>
          <Text style={styles.cameraIcon}>+</Text>
        </TouchableOpacity>

        <View style={styles.textInputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder={
              isEditing ? '메시지 편집...' : '메시지를 입력하세요...'
            }
            value={messageText}
            onChangeText={onChangeText}
            multiline
            placeholderTextColor="#999"
          />
        </View>

        <TouchableOpacity
          style={[
            styles.sendButton,
            (!messageText.trim() || !isConnected) && styles.sendButtonDisabled,
          ]}
          onPress={onSend}
          disabled={!messageText.trim() || !isConnected}>
          <Text style={styles.sendIcon}>➤</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingHorizontal: 15,
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 40 : 12,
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
    paddingTop: Platform.OS === 'ios' ? -2 : 0,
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
