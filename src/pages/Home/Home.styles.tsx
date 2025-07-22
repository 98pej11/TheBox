import {StyleSheet} from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff', // 또는 원하는 배경색
  },
  logoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonBox: {
    paddingHorizontal: 70,
    paddingBottom: 50, // 안전 영역을 위한 여백
    gap: 16, // 버튼 간 간격
  },
  buttonA: {
    backgroundColor: '#007AFF',
    height: 50,
    padding: 10,
    marginBottom: 10,
    borderRadius: 40,
    justifyContent: 'center', // 세로 방향 가운데 정렬
    alignItems: 'center',
  },
  buttonB: {
    backgroundColor: '#fff',
    borderColor: '#cdcbcb', // 테두리 색상 설정
    borderWidth: 1,
    height: 50,
    padding: 10,
    marginBottom: 10,
    borderRadius: 40,
    justifyContent: 'center', // 세로 방향 가운데 정렬
    alignItems: 'center',
  },
  buttonTextA: {
    color: 'white',
    fontSize: 16,
  },
  buttonTextB: {
    color: '#797979',
    fontSize: 16,
  },
});
