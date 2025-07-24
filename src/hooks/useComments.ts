import {useState, useRef} from 'react';
import {TextInput, Alert, Keyboard} from 'react-native';

export const useComments = () => {
  const [commentTexts, setCommentTexts] = useState<{[key: number]: string}>({});
  const inputRefs = useRef<{[key: number]: TextInput}>({});

  const handleCommentChange = (postId: number, text: string) => {
    setCommentTexts(prev => ({
      ...prev,
      [postId]: text,
    }));
  };

  const handleSendComment = async (postId: number) => {
    const commentText = commentTexts[postId];
    if (!commentText || commentText.trim() === '') {
      Alert.alert('알림', '댓글을 입력해주세요.');
      return;
    }

    try {
      // TODO: 실제 댓글 전송 API 호출
      Alert.alert('성공', '댓글이 전송되었습니다.');
      setCommentTexts(prev => ({
        ...prev,
        [postId]: '',
      }));
      Keyboard.dismiss();
    } catch (error) {
      Alert.alert('오류', '댓글 전송에 실패했습니다.');
    }
  };

  return {
    commentTexts,
    inputRefs,
    handleCommentChange,
    handleSendComment,
  };
};
