/**
 * useModal 회귀 테스트 — 게시물 작성 화면의 카테고리/멘션/위치 선택
 *
 * 임시 선택(temp)과 확정 선택(selectedItems)을 나눠 두는 구조. 이 분리가
 * 깨지면 "취소를 눌렀는데 선택이 반영되는" 버그가 난다.
 */
import {renderHook, act} from '@testing-library/react-native';
import {useModal} from '../src/hooks/useModal';

const SEOUL = {locationName: '성수동 24시', latitude: 37.5, longitude: 127.0};

describe('확정 전에는 반영되지 않는다', () => {
  it('고르기만 하면 임시 상태에만 담긴다', () => {
    const {result} = renderHook(() => useModal());

    act(() => result.current.openModal('category'));
    act(() => result.current.toggleCategorySelection('음식'));

    expect(result.current.tempCategory).toEqual(['음식']);
    expect(result.current.selectedItems.category).toEqual([]);
  });

  it('확인을 눌러야 확정된다', () => {
    const {result} = renderHook(() => useModal());

    act(() => result.current.openModal('category'));
    act(() => result.current.toggleCategorySelection('음식'));
    act(() => result.current.confirmModal());

    expect(result.current.selectedItems.category).toEqual(['음식']);
    expect(result.current.modalVisible).toBe(false);
  });

  it('취소하면 고른 것이 버려진다', () => {
    const {result} = renderHook(() => useModal());

    act(() => result.current.openModal('category'));
    act(() => result.current.toggleCategorySelection('음식'));
    act(() => result.current.cancelModal());

    expect(result.current.selectedItems.category).toEqual([]);
    expect(result.current.tempCategory).toEqual([]);
  });

  it('닫기도 취소와 같다', () => {
    const {result} = renderHook(() => useModal());

    act(() => result.current.openModal('mention'));
    act(() => result.current.toggleMentionSelection(7));
    act(() => result.current.closeModal());

    expect(result.current.selectedItems.mention).toEqual([]);
  });
});

describe('다시 열면 확정된 값에서 시작한다', () => {
  it('이전 선택이 임시 상태로 복사된다', () => {
    const {result} = renderHook(() => useModal());

    act(() => result.current.openModal('category'));
    act(() => result.current.toggleCategorySelection('음식'));
    act(() => result.current.confirmModal());

    act(() => result.current.openModal('category'));

    expect(result.current.tempCategory).toEqual(['음식']);
  });

  it('복사본이라 임시에서 지워도 확정본은 그대로다', () => {
    const {result} = renderHook(() => useModal());

    act(() => result.current.openModal('category'));
    act(() => result.current.toggleCategorySelection('음식'));
    act(() => result.current.confirmModal());

    act(() => result.current.openModal('category'));
    act(() => result.current.toggleCategorySelection('음식'));
    act(() => result.current.cancelModal());

    expect(result.current.selectedItems.category).toEqual(['음식']);
  });
});

describe('선택 토글', () => {
  it('같은 항목을 다시 누르면 빠진다', () => {
    const {result} = renderHook(() => useModal());

    act(() => result.current.openModal('category'));
    act(() => result.current.toggleCategorySelection('음식'));
    act(() => result.current.toggleCategorySelection('음식'));

    expect(result.current.tempCategory).toEqual([]);
  });

  it('여러 개를 고를 수 있다', () => {
    const {result} = renderHook(() => useModal());

    act(() => result.current.openModal('mention'));
    act(() => result.current.toggleMentionSelection(1));
    act(() => result.current.toggleMentionSelection(2));

    expect(result.current.tempMention).toEqual([1, 2]);
  });
});

describe('위치는 하나만 고를 수 있다', () => {
  it('새로 고르면 이전 것을 대체한다', () => {
    const {result} = renderHook(() => useModal());
    const other = {locationName: '홍대', latitude: 37.55, longitude: 126.92};

    act(() => result.current.openModal('location'));
    act(() => result.current.setLocationData(SEOUL));
    act(() => result.current.setLocationData(other));

    expect(result.current.tempLocation).toEqual([other]);
  });

  it('확정하면 배열 한 칸으로 들어간다', () => {
    const {result} = renderHook(() => useModal());

    act(() => result.current.openModal('location'));
    act(() => result.current.setLocationData(SEOUL));
    act(() => result.current.confirmModal());

    expect(result.current.selectedItems.location).toEqual([SEOUL]);
  });
});

describe('타입별로 임시 상태가 섞이지 않는다', () => {
  it('카테고리를 확정해도 멘션은 그대로다', () => {
    const {result} = renderHook(() => useModal());

    act(() => result.current.openModal('mention'));
    act(() => result.current.toggleMentionSelection(7));
    act(() => result.current.confirmModal());

    act(() => result.current.openModal('category'));
    act(() => result.current.toggleCategorySelection('음식'));
    act(() => result.current.confirmModal());

    expect(result.current.selectedItems.mention).toEqual([7]);
    expect(result.current.selectedItems.category).toEqual(['음식']);
  });

  it('getCurrentTempSelected는 열린 모달의 것만 준다', () => {
    const {result} = renderHook(() => useModal());

    act(() => result.current.openModal('mention'));
    act(() => result.current.toggleMentionSelection(7));

    expect(result.current.getCurrentTempSelected()).toEqual([7]);
  });

  it('열린 모달이 없으면 빈 배열', () => {
    const {result} = renderHook(() => useModal());

    expect(result.current.getCurrentTempSelected()).toEqual([]);
  });
});
