import React, {useState, useEffect} from 'react';
import {observer} from 'mobx-react-lite';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  SafeAreaView,
  Image,
  TextInput,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';

import SearchIcon from '@/statics/icons/Feed/search.svg';
import MoreIcon from '@/statics/icons/Feed/notice.svg'; // 임시로 사용
import BackIcon from '@/statics/icons/Feed/logo.svg'; // 임시로 사용
import CallIcon from '@/statics/icons/Feed/search.svg'; // 임시로 사용
import VideoIcon from '@/statics/icons/Feed/notice.svg'; // 임시로 사용
import CameraIcon from '@/statics/icons/Footer/camera.svg';
import MicIcon from '@/statics/icons/Footer/user.svg'; // 임시로 사용

import Footer from '@/components/Footer';

// 임시 데이터 타입
interface MessageListItem {
  id: number;
  name: string;
  lastMessage: string;
  time: string;
  profileImage?: string;
  unreadCount?: number;
}

interface ChatMessage {
  id: number;
  message: string;
  isMine: boolean;
  timestamp: string;
  type: 'text' | 'image';
  imageUrl?: string;
}

// 임시 메시지 목록 데이터
const MOCK_MESSAGE_LIST: MessageListItem[] = [
  {
    id: 1,
    name: 'Ruffles',
    lastMessage: 'send message',
    time: '5 minutes ago',
  },
  {
    id: 2,
    name: 'EunJung',
    lastMessage: '안녕',
    time: '5 minutes ago',
  },
  {
    id: 3,
    name: 'JangHo',
    lastMessage: '보냄',
    time: '5 minutes ago',
  },
];

// 임시 채팅 데이터
const MOCK_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 1,
    message: 'send message',
    isMine: false,
    timestamp: 'Today at 7:49 PM',
    type: 'text',
  },
  {
    id: 2,
    message: 'my message1',
    isMine: true,
    timestamp: 'Today at 7:49 PM',
    type: 'text',
  },
  {
    id: 3,
    message: 'send message',
    isMine: false,
    timestamp: 'Today at 7:49 PM',
    type: 'text',
  },
  {
    id: 4,
    message: 'my message2',
    isMine: true,
    timestamp: 'Today at 7:49 PM',
    type: 'text',
  },
  {
    id: 5,
    message: '',
    isMine: true,
    timestamp: 'Today at 7:49 PM',
    type: 'image',
    imageUrl:
      'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400',
  },
  {
    id: 6,
    message: '누구집 고양이야 ?',
    isMine: false,
    timestamp: 'Today at 7:49 PM',
    type: 'text',
  },
];

export default observer(function Chat() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [currentView, setCurrentView] = useState<'list' | 'chat'>('list');
  const [selectedUser, setSelectedUser] = useState<MessageListItem | null>(
    null,
  );
  const [searchText, setSearchText] = useState('');
  const [messageText, setMessageText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // 메시지 목록 렌더링
  const renderMessageListItem = ({item}: {item: MessageListItem}) => (
    <TouchableOpacity
      style={styles.messageListItem}
      onPress={() => {
        setSelectedUser(item);
        setCurrentView('chat');
      }}>
      <View style={styles.profileContainer}>
        {item.profileImage ? (
          <Image
            source={{uri: item.profileImage}}
            style={styles.profileImage}
          />
        ) : (
          <View style={styles.defaultProfile}>
            <Text style={styles.profileInitial}>
              {item.name.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
      </View>
      <View style={styles.messageInfo}>
        <Text style={styles.userName}>{item.name}</Text>
        <Text style={styles.lastMessage}>{item.lastMessage}</Text>
      </View>
      <View style={styles.timeContainer}>
        <Text style={styles.timeText}>{item.time}</Text>
        <TouchableOpacity style={styles.cameraButton}>
          <CameraIcon width={20} height={20} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  // 채팅 메시지 렌더링
  const renderChatMessage = ({item}: {item: ChatMessage}) => (
    <View
      style={[
        styles.messageContainer,
        item.isMine && styles.myMessageContainer,
      ]}>
      {!item.isMine && (
        <View style={styles.chatProfileContainer}>
          <View style={styles.chatProfile}>
            <Text style={styles.chatProfileInitial}>
              {selectedUser?.name.charAt(0).toUpperCase()}
            </Text>
          </View>
        </View>
      )}
      <View
        style={[
          styles.messageBubble,
          item.isMine ? styles.myMessage : styles.otherMessage,
        ]}>
        {item.type === 'text' ? (
          <Text
            style={[styles.messageText, item.isMine && styles.myMessageText]}>
            {item.message}
          </Text>
        ) : (
          <Image source={{uri: item.imageUrl}} style={styles.messageImage} />
        )}
      </View>
    </View>
  );

  // 메시지 목록 화면
  const renderMessageList = () => (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} />

      {/* MyProfile 스타일 검색바 */}
      <View style={styles.searchContainer}>
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <SearchIcon width={16} height={16} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search for friends..."
              value={searchText}
              onChangeText={setSearchText}
              placeholderTextColor="#999"
            />
            {searchText.length > 0 && (
              <TouchableOpacity
                style={styles.clearButton}
                onPress={() => setSearchText('')}>
                <Text style={styles.clearText}>×</Text>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity style={styles.dotsButton}>
            <Text style={styles.dotsText}>⋯</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 메시지 목록 */}
      <FlatList
        data={MOCK_MESSAGE_LIST}
        renderItem={renderMessageListItem}
        keyExtractor={item => item.id.toString()}
        style={styles.messageList}
        showsVerticalScrollIndicator={false}
      />

      <Footer />
    </View>
  );

  // 채팅 화면
  const renderChatView = () => (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} />

      {/* 채팅 헤더 */}
      <View style={styles.chatHeader}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setCurrentView('list')}>
          <Text style={styles.backButtonText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.chatHeaderInfo}>
          <View style={styles.chatHeaderProfile}>
            <Text style={styles.chatHeaderInitial}>
              {selectedUser?.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.chatHeaderName}>
            {selectedUser?.name.replace(' (Me)', '')}
          </Text>
        </View>

        <View style={styles.chatHeaderActions}>
          <TouchableOpacity style={styles.headerActionButton}>
            <CallIcon width={20} height={20} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerActionButton}>
            <VideoIcon width={20} height={20} />
          </TouchableOpacity>
        </View>
      </View>

      {/* 채팅 메시지 */}
      <FlatList
        data={MOCK_CHAT_MESSAGES}
        renderItem={renderChatMessage}
        keyExtractor={item => item.id.toString()}
        style={styles.chatList}
        showsVerticalScrollIndicator={false}
      />

      {/* 타이핑 인디케이터 */}
      {isTyping && (
        <View style={styles.typingContainer}>
          <View style={styles.chatProfileContainer}>
            <View style={styles.chatProfile}>
              <Text style={styles.chatProfileInitial}>R</Text>
            </View>
          </View>
          <View style={styles.typingBubble}>
            <Text style={styles.typingText}>••• Ruffles is typing</Text>
          </View>
        </View>
      )}

      {/* 메시지 입력 */}
      <View style={styles.inputContainer}>
        <TouchableOpacity style={styles.cameraInputButton}>
          <CameraIcon width={22} height={22} />
        </TouchableOpacity>
        <TextInput
          style={styles.messageInput}
          placeholder="Send Message.."
          value={messageText}
          onChangeText={setMessageText}
          multiline
        />
        <TouchableOpacity style={styles.micButton}>
          <MicIcon width={24} height={24} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return currentView === 'list' ? renderMessageList() : renderChatView();
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  safeArea: {
    backgroundColor: '#fff',
  },

  // 메시지 목록 스타일
  header: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },

  // MyProfile 스타일 검색바
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  searchIcon: {
    marginRight: 10,
    color: '#999',
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    padding: 0,
  },
  clearButton: {
    padding: 5,
  },
  clearText: {
    fontSize: 18,
    color: '#999',
    fontWeight: 'bold',
  },
  dotsButton: {
    padding: 8,
  },
  dotsText: {
    fontSize: 20,
    color: '#666',
    fontWeight: 'bold',
  },

  messageList: {
    flex: 1,
    paddingBottom: 100,
  },
  messageListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  profileContainer: {
    marginRight: 15,
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  defaultProfile: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
  },
  messageInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  lastMessage: {
    fontSize: 14,
    color: '#666',
  },
  timeContainer: {
    alignItems: 'flex-end',
  },
  timeText: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  cameraButton: {
    padding: 5,
  },

  // 채팅 화면 스타일
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backButton: {
    padding: 5,
    marginRight: 10,
  },
  backButtonText: {
    fontSize: 24,
    color: '#8426ee',
    fontWeight: 'bold',
  },
  chatHeaderInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  chatHeaderProfile: {
    width: 35,
    height: 35,
    borderRadius: 17.5,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  chatHeaderInitial: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  chatHeaderName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  chatHeaderActions: {
    flexDirection: 'row',
  },
  headerActionButton: {
    padding: 8,
    marginLeft: 5,
  },
  chatList: {
    flex: 1,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  messageContainer: {
    flexDirection: 'row',
    marginVertical: 5,
    alignItems: 'flex-end',
  },
  myMessageContainer: {
    justifyContent: 'flex-end',
  },
  chatProfileContainer: {
    marginRight: 10,
    width: 35,
  },
  chatProfile: {
    width: 35,
    height: 35,
    borderRadius: 17.5,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatProfileInitial: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666',
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 20,
    marginBottom: 5,
  },
  otherMessage: {
    backgroundColor: '#F0F0F0',
    alignSelf: 'flex-start',
  },
  myMessage: {
    backgroundColor: '#8426ee',
    alignSelf: 'flex-end',
  },
  messageText: {
    fontSize: 16,
    color: '#000',
  },
  myMessageText: {
    color: '#fff',
  },
  messageImage: {
    width: 200,
    height: 150,
    borderRadius: 15,
  },
  typingContainer: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    paddingVertical: 5,
    alignItems: 'flex-end',
  },
  typingBubble: {
    backgroundColor: '#F0F0F0',
    padding: 12,
    borderRadius: 20,
    marginBottom: 5,
  },
  typingText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    backgroundColor: '#fff',
    paddingBottom: 34,
  },
  cameraInputButton: {
    padding: 10,

    borderRadius: 25,
    marginRight: 10,
  },
  messageInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    maxHeight: 100,
    fontSize: 16,
  },
  micButton: {
    padding: 10,
    marginLeft: 10,
  },
});
