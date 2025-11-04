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
  Keyboard,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';

import {useChatRoom} from '@/hooks/useChatRoom';
import {ChatHeader} from '@/pages/chat/ChatHeader';
import {ChatMessage} from '@/pages/chat/ChatMessage';
import {ChatInput} from '@/pages/chat/ChatInput';
import {ChatTypingIndicator} from '@/pages/chat/ChatTypingIndicator';
import {chatStore} from '@/stores/chatStore';

export default observer(function OneChat() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const flatListRef = useRef<FlatList>(null);

  const {
    messageText,
    loading,
    error,
    setMessageText,
    handleSendMessage,
    handleMessageTextChange,
    initializeChatRoom,
  } = useChatRoom();

  useEffect(() => {
    if (!chatStore.selectedChatRoom) {
      console.log('⚠️ No chat room selected, going back');
      navigation.goBack();
    }
  }, [chatStore.selectedChatRoom]);

  useEffect(() => {
    if (chatStore.currentRoomMessages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({animated: true});
      }, 100);
    }
  }, [chatStore.currentRoomMessages.length]);

  // 타이핑 상태가 변경될 때 스크롤
  useEffect(() => {
    if (
      chatStore.isOtherUserTyping &&
      chatStore.currentRoomMessages.length > 0
    ) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({animated: true});
      }, 100);
    }
  }, [chatStore.isOtherUserTyping]);

  // 👇 수정: 키보드가 나타날 때 즉시 스크롤
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        requestAnimationFrame(() => {
          flatListRef.current?.scrollToEnd({animated: false});
        });
      },
    );

    return () => {
      keyboardDidShowListener.remove();
    };
  }, []);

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

      <KeyboardAvoidingView
        style={styles.chatArea}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}>
        <View style={styles.messagesContainer}>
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
            contentContainerStyle={[
              styles.messagesContent,
              chatStore.isOtherUserTyping && styles.messagesContentWithTyping,
            ]}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={renderEmpty}
            onContentSizeChange={() => {
              requestAnimationFrame(() => {
                flatListRef.current?.scrollToEnd({animated: false});
              });
            }}
          />
          <ChatTypingIndicator />
        </View>
        <ChatInput
          messageText={messageText}
          isConnected={chatStore.isConnected}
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
  messagesContainer: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    paddingVertical: 20,
    paddingBottom: 10,
    flexGrow: 1,
  },
  messagesContentWithTyping: {
    paddingBottom: 60,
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
