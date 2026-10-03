/**
 * useLocation 회귀 테스트 — 위치 권한 → 현재 위치 → 근처 장소
 *
 * 권한을 거절당했을 때 로딩이 안 풀리면 화면이 스피너에 갇힌다.
 */
const mockAlert = jest.fn();
jest.mock('react-native', () => ({Alert: {alert: (...a: any[]) => mockAlert(...a)}}));

const mockRequestPermission = jest.fn();
const mockGetCurrentPosition = jest.fn();
jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: (...a: any[]) => mockRequestPermission(...a),
  getCurrentPositionAsync: (...a: any[]) => mockGetCurrentPosition(...a),
  Accuracy: {High: 4},
}));

const mockFetch = jest.fn();
(globalThis as any).fetch = (...a: any[]) => mockFetch(...a);

import {renderHook, act} from '@testing-library/react-native';
import {useLocation} from '../src/hooks/useLocation';

const HERE = {coords: {latitude: 37.5, longitude: 127.0}};

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'error').mockImplementation(() => {});
  mockRequestPermission.mockResolvedValue({status: 'granted'});
  mockGetCurrentPosition.mockResolvedValue(HERE);
  mockFetch.mockResolvedValue({
    json: async () => ({
      documents: [
        {place_name: '성수동 24시', x: '127.01', y: '37.51'},
        {place_name: '홍대 카페', x: '126.92', y: '37.55'},
      ],
    }),
  });
});

describe('성공 경로', () => {
  it('현재 위치를 맨 앞에 두고 근처 장소를 잇는다', async () => {
    const {result} = renderHook(() => useLocation());

    await act(async () => {
      await result.current.fetchNearbyPlaces();
    });

    expect(result.current.nearbyPlaces[0]).toEqual({
      locationName: '현재 위치', latitude: 37.5, longitude: 127.0,
    });
    expect(result.current.nearbyPlaces).toHaveLength(3);
    expect(result.current.currentLocation?.locationName).toBe('현재 위치');
  });

  it('카카오 응답의 x/y 문자열을 숫자 좌표로 바꾼다', async () => {
    const {result} = renderHook(() => useLocation());

    await act(async () => {
      await result.current.fetchNearbyPlaces();
    });

    expect(result.current.nearbyPlaces[1]).toEqual({
      locationName: '성수동 24시', latitude: 37.51, longitude: 127.01,
    });
  });

  it('장소는 10개까지만 쓴다', async () => {
    mockFetch.mockResolvedValue({
      json: async () => ({
        documents: Array.from({length: 30}, (_, i) => ({
          place_name: `장소${i}`, x: '127', y: '37',
        })),
      }),
    });
    const {result} = renderHook(() => useLocation());

    await act(async () => {
      await result.current.fetchNearbyPlaces();
    });

    // 현재 위치 1 + 장소 10
    expect(result.current.nearbyPlaces).toHaveLength(11);
  });

  it('끝나면 로딩이 풀린다', async () => {
    const {result} = renderHook(() => useLocation());

    await act(async () => {
      await result.current.fetchNearbyPlaces();
    });

    expect(result.current.isLoading).toBe(false);
  });
});

describe('권한 거절', () => {
  it('알리고 조회를 멈춘다', async () => {
    mockRequestPermission.mockResolvedValue({status: 'denied'});
    const {result} = renderHook(() => useLocation());

    await act(async () => {
      await result.current.fetchNearbyPlaces();
    });

    expect(mockAlert).toHaveBeenCalledWith(
      '권한 필요',
      expect.stringContaining('위치 권한이 필요합니다'),
    );
    expect(mockGetCurrentPosition).not.toHaveBeenCalled();
  });

  it('로딩이 반드시 풀린다 (화면이 스피너에 갇히지 않도록)', async () => {
    mockRequestPermission.mockResolvedValue({status: 'denied'});
    const {result} = renderHook(() => useLocation());

    await act(async () => {
      await result.current.fetchNearbyPlaces();
    });

    expect(result.current.isLoading).toBe(false);
  });
});

describe('실패 경로', () => {
  it('현재 위치를 못 얻으면 알리고 로딩을 푼다', async () => {
    mockGetCurrentPosition.mockRejectedValue(new Error('GPS off'));
    const {result} = renderHook(() => useLocation());

    await act(async () => {
      await result.current.fetchNearbyPlaces();
    });

    expect(mockAlert).toHaveBeenCalledWith('오류', '위치 정보를 가져올 수 없습니다.');
    expect(result.current.isLoading).toBe(false);
  });

  it('장소 검색이 실패해도 현재 위치는 남는다', async () => {
    mockFetch.mockRejectedValue(new Error('network'));
    const {result} = renderHook(() => useLocation());

    await act(async () => {
      await result.current.fetchNearbyPlaces();
    });

    expect(result.current.nearbyPlaces).toHaveLength(1);
    expect(result.current.nearbyPlaces[0].locationName).toBe('현재 위치');
  });

  it('응답에 documents가 없어도 현재 위치는 남는다', async () => {
    mockFetch.mockResolvedValue({json: async () => ({})});
    const {result} = renderHook(() => useLocation());

    await act(async () => {
      await result.current.fetchNearbyPlaces();
    });

    expect(result.current.nearbyPlaces).toHaveLength(1);
  });
});
