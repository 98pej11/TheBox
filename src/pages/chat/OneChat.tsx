import React, {useEffect, useRef} from 'react';
import {observer} from 'mobx-react-lite';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';

// Hooks
import {useWebSocket} from '@/hooks/useWebSocket';
import {useChatRoom} from '@/hooks/useChatRoom';

// Components - 경로 수정
import {ChatHeader} from '@/pages/chat/ChatHeader';
import {ChatMessage} from '@/pages/chat/ChatMessage';
import {ChatInput} from '@/pages/chat/ChatInput';

// Stores
import {chatStore} from '@/stores/chatStore';
import {accountStore} from '@/stores/accountStore';

const WS_URL =
  'ws://ec2-54-180-103-157.ap-northeast-2.compute.amazonaws.com:8080/ws-raw';

export default observer(function OneChat() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const userId = accountStore.userId || 1;

  const flatListRef = useRef<FlatList>(null);

  // WebSocket Hook
  const {
    enterRoom: wsEnterRoom,
    leaveRoom: wsLeaveRoom,
    sendMessage: wsSendMessage,
    sendTyping: wsSendTyping,
    editMessage: wsEditMessage,
  } = useWebSocket(
    WS_URL,
    userId,
    data => {
      console.log('💬 Message handler called');
      chatStore.handleWebSocketMessage(data);
    },
    connected => {
      console.log(`🔌 Connection changed: ${connected}`);
      chatStore.setConnectionStatus(connected);
    },
  );

  // ChatRoom Hook
  const {
    messageText,
    editingMessageId,
    loading,
    error,
    setEditingMessageId,
    setMessageText,
    handleSendMessage,
    handleMessageTextChange,
    initializeChatRoom,
  } = useChatRoom(
    wsEnterRoom,
    wsLeaveRoom,
    wsSendMessage,
    wsSendTyping,
    wsEditMessage,
  );

  // 기존 useEffect 제거하고 이렇게 변경
  useEffect(() => {
    if (!chatStore.selectedChatRoom) {
      console.log('⚠️ No chat room selected, going back');
      navigation.goBack();
      return;
    }

    console.log('📱 OneChat 마운트됨');

    // cleanup 함수에서 방 나가기만 하고 WebSocket은 유지
    return () => {
      console.log('📱 OneChat 언마운트됨');
      // wsLeaveRoom은 호출하지 않음 (WebSocket 연결 유지)
    };
  }, []);

  useEffect(() => {
    if (chatStore.currentRoomMessages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({animated: true});
      }, 100);
    }
  }, [chatStore.currentRoomMessages.length]);

  const renderEmpty = () => (
    <View style={styles.emptyChatContainer}>
      <Text style={styles.emptyChatText}>
        {chatStore.selectedChatRoom
          ? `${chatStore.selectedChatRoom.userSummary.lastName} ${chatStore.selectedChatRoom.userSummary.firstName}님과의 대화를 시작해보세요!`
          : '대화를 시작해보세요!'}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.safeArea} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8426ee" />
          <Text style={styles.loadingText}>채팅방을 불러오는 중...</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.safeArea} />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={initializeChatRoom}>
            <Text style={styles.retryText}>다시 시도</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} />

      <ChatHeader
        chatRoom={chatStore.selectedChatRoom}
        isConnected={chatStore.isConnected}
        onBackPress={() => navigation.goBack()}
      />

      {editingMessageId && (
        <View style={styles.editModeIndicator}>
          <Text style={styles.editModeText}>메시지 편집 중...</Text>
          <TouchableOpacity
            onPress={() => {
              setEditingMessageId(null);
              setMessageText('');
            }}>
            <Text style={styles.editModeCancelText}>취소</Text>
          </TouchableOpacity>
        </View>
      )}

      <KeyboardAvoidingView
        style={styles.chatArea}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
        <FlatList
          ref={flatListRef}
          data={chatStore.currentRoomMessages}
          renderItem={({item, index}) => (
            <ChatMessage
              item={item}
              index={index}
              messages={chatStore.currentRoomMessages}
              chatRoom={chatStore.selectedChatRoom}
            />
          )}
          keyExtractor={item => item.messageId.toString()}
          style={styles.messagesList}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmpty}
        />

        <ChatInput
          messageText={messageText}
          isConnected={chatStore.isConnected}
          isEditing={!!editingMessageId}
          onChangeText={handleMessageTextChange}
          onSend={handleSendMessage}
        />
      </KeyboardAvoidingView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  safeArea: {
    backgroundColor: '#fff',
  },
  chatArea: {
    flex: 1,
  },
  messagesList: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  messagesContent: {
    paddingVertical: 20,
    paddingBottom: 10,
  },
  emptyChatContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyChatText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  editModeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#d1ecf1',
    borderBottomWidth: 1,
    borderBottomColor: '#bee5eb',
  },
  editModeText: {
    color: '#0c5460',
    fontSize: 12,
    fontWeight: '500',
  },
  editModeCancelText: {
    color: '#dc3545',
    fontSize: 12,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#ff4444',
    marginBottom: 20,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#8426ee',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
