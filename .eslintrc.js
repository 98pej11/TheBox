module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    // MobX observer 컴포넌트에서 스토어 값(예: chatStore.isOtherUserTyping)을
    // 의존성으로 쓰는 패턴을 이 규칙이 오탐한다. 제안대로 빼면 observable 변경 시
    // 효과가 재실행되지 않아 실제 동작이 깨지므로 warn으로 낮춘다.
    'react-hooks/exhaustive-deps': 'warn',
  },
};
