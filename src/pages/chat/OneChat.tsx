import React, {useEffect, useRef, useState, useCallback} from 'react';
import {observer} from 'mobx-react-lite';
import {View, TouchableOpacity, TouchableWithoutFeedback, FlatList, SafeAreaView, KeyboardAvoidingView, Platform, ActivityIndicator, StyleSheet, Keyboard, Modal, Dimensions, Alert, useColorScheme, } from 'react-native';
import {t} from '@/i18n';
import {AppText} from '@/components/AppText';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '@/types/navigationTypes';
import {Message} from '@/types/chat';
import {Colors, StaticColors} from '@/styles/colors';
import {getMimeTypeFromPath} from '@/utils/fileUtils';

import {useChatRoom} from '@/hooks/useChatRoom';
import {ChatHeader} from '@/pages/chat/ChatHeader';
import {ChatMessage} from '@/pages/chat/ChatMessage';
import {ChatInput} from '@/pages/chat/ChatInput';
import {ChatTypingIndicator} from '@/pages/chat/ChatTypingIndicator';
import {chatStore} from '@/stores/chatStore';
import {websocketStore} from '@/stores/websocketStore';
import CopyIcon from '@/statics/icons/Chat/copy.svg';
import ReplyIcon from '@/statics/icons/Chat/reply.svg';
import {PencilSimple, Flag} from 'phosphor-react-native';
import TrashIcon from '@/statics/icons/Chat/trash.svg';
import {formatChatPartnerName} from '@/utils/nameUtils';
import {showToast} from '@/stores/toastStore';

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const EMOJI_OPTIONS = ['❤️', '😊', '🥳', '😮', '😍', '🥲'];

export default observer(function OneChat() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const flatListRef = useRef<FlatList>(null);

  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [showReactionModal, setShowReactionModal] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);

  const {
    messageText,
    loading,
    error,
    setMessageText,
    handleSendMessage,
    handleSendMedia,
    handleSendPoke,
    handleMessageTextChange,
    initializeChatRoom,
  } = useChatRoom();

  useEffect(() => {
    if (!chatStore.selectedChatRoom) {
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

  const handleAttachPress = () => {
    setShowAttachMenu(true);
  };

  const sendPickedAsset = (asset: ImagePicker.ImagePickerAsset) => {
    const mimeType = asset.mimeType || getMimeTypeFromPath(asset.uri);
    handleSendMedia(asset.uri, mimeType);
  };

  const handlePickFromLibrary = async () => {
    setShowAttachMenu(false);
    const {status} = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      quality: 0.8,
    });

    if (result.canceled || result.assets.length === 0) return;
    sendPickedAsset(result.assets[0]);
  };

  const handleTakePhoto = async () => {
    setShowAttachMenu(false);
    const {status} = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return;

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      quality: 0.8,
    });

    if (result.canceled || result.assets.length === 0) return;
    sendPickedAsset(result.assets[0]);
  };

  const handleMessageLongPress = useCallback((message: Message) => {
    setSelectedMessage(message);
    setShowReactionModal(true);
  }, []);

  const handleEmojiSelect = (emojiIndex: number) => {
    if (!chatStore.selectedChatRoom || !selectedMessage) return;

    // 서버 reaction 값은 1부터 시작 (EMOJI_OPTIONS 배열 인덱스는 0부터)
    websocketStore.sendReaction(selectedMessage.messageId, emojiIndex + 1);

    setShowReactionModal(false);
    setSelectedMessage(null);
  };

  const handleCopy = () => {
    if (selectedMessage?.content) {
      Clipboard.setStringAsync(selectedMessage.content);
    }
    setShowReactionModal(false);
    setSelectedMessage(null);
  };

  const handleReply = () => {
    if (selectedMessage) {
      chatStore.setReplyTarget(selectedMessage);
    }
    setShowReactionModal(false);
    setSelectedMessage(null);
  };

  // 입력창을 편집 모드로 전환 — 실제 전송은 useChatRoom.handleSendMessage에서
  const handleEdit = () => {
    if (selectedMessage) {
      chatStore.setEditTarget(selectedMessage);
      // POKE 등 content가 없는 메시지 타입 대비
      setMessageText(selectedMessage.content ?? '');
    }
    setShowReactionModal(false);
    setSelectedMessage(null);
  };

  const handleDelete = () => {
    const target = selectedMessage;
    setShowReactionModal(false);
    setSelectedMessage(null);

    if (!target) return;

    Alert.alert(t('메시지 삭제'), t('이 메시지를 삭제할까요?'), [
      {text: t('취소'), style: 'cancel'},
      {
        text: t('삭제'),
        style: 'destructive',
        onPress: () => {
          if (!websocketStore.sendDelete(target.messageId)) {
            showToast(t('연결 중입니다. 잠시 후 다시 시도해 주세요.'));
          }
        },
      },
    ]);
  };

  const handleReport = () => {
    const target = selectedMessage;
    setShowReactionModal(false);
    if (target) {
      navigation.navigate('Report', {
        targetType: 'CHAT_MESSAGE',
        targetId: target.messageId,
      });
    }
  };

  const closeModal = () => {
    setShowReactionModal(false);
    setSelectedMessage(null);
  };

  const renderEmpty = () => (
    <View style={styles.emptyChatContainer}>
      <AppText style={[styles.emptyChatText, {color: theme.textSecondary}]}>
        {chatStore.selectedChatRoom
          ? t('{name}님과의 대화를 시작해보세요!', {
              name: formatChatPartnerName(chatStore.selectedChatRoom.userSummary),
            })
          : t('대화를 시작해보세요!')}
      </AppText>
    </View>
  );

  // 친구가 아닌 방(삭제·차단 구별 없음)은 지난 대화만 보여주고 보낼 수 없게 한다
  const canSend = chatStore.selectedChatRoom?.userSummary.isFriend !== false;

  if (loading) {
    return (
      <View style={[styles.container, {backgroundColor: theme.background}]}>
        <SafeAreaView style={{backgroundColor: theme.background}} />
        <ChatHeader
          chatRoom={chatStore.selectedChatRoom}
          onBackPress={() => navigation.goBack()}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.brand} />
          <AppText style={[styles.loadingText, {color: theme.textSecondary}]}>
            {t('채팅방을 불러오는 중...')}
          </AppText>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, {backgroundColor: theme.background}]}>
        <SafeAreaView style={{backgroundColor: theme.background}} />
        <ChatHeader
          chatRoom={chatStore.selectedChatRoom}
          onBackPress={() => navigation.goBack()}
        />
        <View style={styles.errorContainer}>
          <AppText style={[styles.errorText, {color: theme.danger}]}>{error}</AppText>
          <TouchableOpacity
            style={[styles.retryButton, {backgroundColor: theme.brand}]}
            onPress={initializeChatRoom}>
            <AppText style={[styles.retryText, {color: theme.onBrand}]}>{t('다시 시도')}</AppText>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      <SafeAreaView style={{backgroundColor: theme.background}} />

      <ChatHeader
        chatRoom={chatStore.selectedChatRoom}
        onBackPress={() => navigation.goBack()}
        onPokePress={canSend ? handleSendPoke : undefined}
      />

      <KeyboardAvoidingView
        style={styles.chatArea}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}>
        <View
          style={[styles.messagesContainer, {backgroundColor: theme.background}]}>
          <FlatList
            ref={flatListRef}
            data={chatStore.currentRoomMessages}
            renderItem={({item, index}) => (
              <ChatMessage
                item={item}
                index={index}
                messages={chatStore.currentRoomMessages}
                chatRoom={chatStore.selectedChatRoom}
                onLongPress={handleMessageLongPress}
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
        {canSend ? (
          <ChatInput
            messageText={messageText}
            isConnected={chatStore.isConnected}
            onChangeText={handleMessageTextChange}
            onSend={handleSendMessage}
            onCameraPress={handleAttachPress}
          />
        ) : (
          <View style={[styles.notFriendNotice, {borderTopColor: theme.border}]}>
            <AppText style={[styles.notFriendText, {color: theme.textSecondary}]}>
              {t('친구가 아니라서 메시지를 보낼 수 없어요.')}
            </AppText>
          </View>
        )}
      </KeyboardAvoidingView>

      {/* 공유 리액션 모달 (1개만 렌더). 친구가 아닌 방은 서버가 공감·답글·수정을 거절(NOT_FRIEND)하므로 복사·신고·삭제만 둔다 */}
      <Modal
        visible={showReactionModal}
        transparent={true}
        animationType="fade"
        onRequestClose={closeModal}>
        <TouchableWithoutFeedback onPress={closeModal}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.centeredContent}>
                {canSend && (
                <View
                  style={[
                    styles.emojiBar,
                    {backgroundColor: theme.modalBackground},
                  ]}>
                  <AppText
                    style={[styles.emojiBarTitle, {color: theme.textSecondary}]}>
                    {t('공감을 남기려면 눌러주세요')}
                  </AppText>
                  <View style={styles.emojiRow}>
                    {EMOJI_OPTIONS.map((emoji, idx) => (
                      <TouchableOpacity
                        key={idx}
                        style={styles.emojiButton}
                        onPress={() => handleEmojiSelect(idx)}>
                        <AppText style={styles.emojiText}>{emoji}</AppText>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                )}

                {selectedMessage && (
                  <View
                    style={[
                      styles.messageAndOptionsWrapper,
                      selectedMessage.isMyMessage
                        ? styles.messageAndOptionsRight
                        : styles.messageAndOptionsLeft,
                    ]}>
                    <View style={styles.messagePreviewContainer}>
                      <View
                        style={[
                          styles.messageBubblePreview,
                          selectedMessage.isMyMessage
                            ? [
                              styles.myMessageBubble,
                              {backgroundColor: theme.bubbleMe},
                            ]
                            : [
                                styles.otherMessageBubble,
                                {backgroundColor: theme.inputBackground},
                              ],
                        ]}>
                        <AppText
                          style={[
                            styles.messageTextPreview,
                            selectedMessage.isMyMessage
                              ? {color: theme.bubbleMeText}
                              : {color: theme.text},
                          ]}>
                          {selectedMessage.content}
                        </AppText>
                      </View>
                    </View>

                    <View
                      style={[
                        styles.optionsMenu,
                        {maxWidth: 150, backgroundColor: theme.cardBackground},
                      ]}>
                      {canSend && (
                      <TouchableOpacity
                        style={[styles.optionItem, {borderBottomColor: theme.border}]}
                        onPress={handleReply}>
                        <ReplyIcon width={18} height={18} color={theme.text} />
                        <AppText style={[styles.optionText, {color: theme.text}]}>{t('답글 달기')}</AppText>
                      </TouchableOpacity>
                      )}

                      <TouchableOpacity
                        style={
                          selectedMessage.isMyMessage
                            ? styles.optionItem
                            : [styles.optionItem, {borderBottomColor: theme.border}]
                        }
                        onPress={handleCopy}>
                        <CopyIcon width={18} height={18} color={theme.text} />
                        <AppText style={[styles.optionText, {color: theme.text}]}>{t('복사')}</AppText>
                      </TouchableOpacity>

                      {/* 신고는 상대 메시지에만 노출 */}
                      {!selectedMessage.isMyMessage && (
                        <TouchableOpacity
                          style={[styles.optionItem, styles.optionItemLast]}
                          onPress={handleReport}>
                          <Flag size={18} color={theme.danger} />
                          <AppText style={[styles.optionText, {color: theme.danger}]}>
                            {t('신고')}
                          </AppText>
                        </TouchableOpacity>
                      )}

                      {/* 수정·삭제는 본인 메시지에만 노출 */}
                      {selectedMessage.isMyMessage && (
                        <>
                          {canSend && (
                          <TouchableOpacity
                            style={[styles.optionItem, {borderBottomColor: theme.border}]}
                            onPress={handleEdit}>
                            <PencilSimple size={18} color={theme.text} />
                            <AppText style={[styles.optionText, {color: theme.text}]}>{t('수정')}</AppText>
                          </TouchableOpacity>
                          )}

                          <TouchableOpacity
                            style={[styles.optionItem, styles.optionItemLast]}
                            onPress={handleDelete}>
                            <TrashIcon width={18} height={18} color={theme.danger} />
                            <AppText
                              style={[styles.optionText, {color: theme.danger}]}>
                              {t('삭제')}
                            </AppText>
                          </TouchableOpacity>
                        </>
                      )}
                    </View>
                  </View>
                )}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* 첨부 선택(사진첩/카메라) */}
      <Modal
        transparent
        visible={showAttachMenu}
        animationType="slide"
        onRequestClose={() => setShowAttachMenu(false)}>
        <View style={styles.attachOverlay}>
          <TouchableWithoutFeedback onPress={() => setShowAttachMenu(false)}>
            <View style={{flex: 1}} />
          </TouchableWithoutFeedback>
          <View
            style={[
              styles.attachSheet,
              {backgroundColor: theme.cardBackground},
            ]}>
            <View style={styles.attachHandleBar}>
              <View
                style={[
                  styles.attachHandle,
                  {backgroundColor: theme.inputBorder},
                ]}
              />
            </View>
            <TouchableOpacity
              style={[styles.attachOption, {borderTopColor: theme.border}]}
              onPress={handlePickFromLibrary}>
              <AppText style={[styles.attachOptionText, {color: theme.text}]}>{t('사진첩')}</AppText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.attachOption, {borderTopColor: theme.border}]}
              onPress={handleTakePhoto}>
              <AppText style={[styles.attachOptionText, {color: theme.text}]}>{t('카메라')}</AppText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.attachOption, styles.attachCancel, {borderTopColor: theme.border}]}
              onPress={() => setShowAttachMenu(false)}>
              <AppText style={[styles.attachOptionText, styles.attachCancelText, {color: theme.textSecondary}]}>
                {t('취소')}
              </AppText>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
});

// 색상은 전부 theme에서 런타임 주입 — Dusk는 brand가 라이트/다크에서 다르다
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  chatArea: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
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
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    fontWeight: 'bold',
  },
  notFriendNotice: {
    borderTopWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: Platform.OS === 'ios' ? 40 : 16,
    alignItems: 'center',
  },
  notFriendText: {
    fontSize: 14,
    textAlign: 'center',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: StaticColors.scrimStrong,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centeredContent: {
    width: SCREEN_WIDTH * 0.85,
    alignItems: 'center',
  },
  emojiBar: {
    borderRadius: 30,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 12,
    width: '100%',
  },
  emojiBarTitle: {
    fontSize: 10,
    textAlign: 'center',
    marginBottom: 10,
  },
  emojiRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  emojiButton: {
    padding: 3,
  },
  emojiText: {
    fontSize: 28,
  },
  messageAndOptionsWrapper: {
    width: '100%',
  },
  messageAndOptionsLeft: {
    alignItems: 'flex-start',
  },
  messageAndOptionsRight: {
    alignItems: 'flex-end',
  },
  messagePreviewContainer: {
    marginBottom: 12,
  },
  messageBubblePreview: {
    maxWidth: '70%',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
  },
  myMessageBubble: {
    borderBottomRightRadius: 5,
  },
  otherMessageBubble: {
    borderBottomLeftRadius: 5,
  },
  messageTextPreview: {
    fontSize: 16,
    lineHeight: 20,
  },
  optionsMenu: {
    borderRadius: 16,
    overflow: 'hidden',
    minWidth: 140,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    gap: 12,
  },
  optionItemLast: {
    borderBottomWidth: 0,
  },
  optionText: {
    fontSize: 15,
  },
  attachOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: StaticColors.scrim,
  },
  attachSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 34,
  },
  attachHandleBar: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 4,
  },
  attachHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
  },
  attachOption: {
    paddingVertical: 16,
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  attachOptionText: {
    fontSize: 16,
  },
  attachCancel: {
    marginTop: 8,
    borderTopWidth: 0,
  },
  attachCancelText: {
    fontWeight: '600',
  },
});
