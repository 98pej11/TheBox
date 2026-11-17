import * as Location from 'expo-location';
import {formatGeocodedAddress, getAddressName} from '../src/utils/locationUtils';

jest.mock('expo-location', () => ({reverseGeocodeAsync: jest.fn()}));

const reverseGeocode = Location.reverseGeocodeAsync as jest.Mock;
const mockKakao = (documents: any) =>
  ((globalThis as any).fetch = jest.fn().mockResolvedValue({json: async () => ({documents})}) as any);

describe('formatGeocodedAddress', () => {
  const base = {district: null, street: null, name: null} as any;

  it('street가 name에 포함되면 한 번만 표시', () => {
    expect(
      formatGeocodedAddress({...base, district: '역삼동', street: '테헤란로', name: '테헤란로 123'}),
    ).toBe('역삼동 테헤란로 123');
  });

  it('name과 street가 같으면 한 번만 표시', () => {
    expect(formatGeocodedAddress({...base, street: '테헤란로', name: '테헤란로'})).toBe('테헤란로');
  });

  it('값이 없으면 빈 문자열', () => {
    expect(formatGeocodedAddress(undefined)).toBe('');
    expect(formatGeocodedAddress(base)).toBe('');
  });
});

describe('getAddressName', () => {
  beforeEach(() => reverseGeocode.mockReset());

  it('카카오 도로명 주소 우선', async () => {
    mockKakao([{road_address: {address_name: '서울 강남구 테헤란로 123'}, address: {address_name: '서울 강남구 역삼동 1'}}]);
    expect(await getAddressName(37.5, 127.03)).toBe('서울 강남구 테헤란로 123');
    expect(reverseGeocode).not.toHaveBeenCalled();
  });

  it('도로명이 없으면 지번 주소', async () => {
    mockKakao([{road_address: null, address: {address_name: '서울 강남구 역삼동 1'}}]);
    expect(await getAddressName(37.5, 127.03)).toBe('서울 강남구 역삼동 1');
  });

  it('카카오 결과가 없으면(해외) 기기 역지오코딩', async () => {
    mockKakao([]);
    reverseGeocode.mockResolvedValue([{district: null, street: 'Main St', name: 'Main St 1'}]);
    expect(await getAddressName(40.7, -74)).toBe('Main St 1');
  });

  it('카카오가 응답 없으면 5초 뒤 기기 역지오코딩으로 넘어감', async () => {
    jest.useFakeTimers();
    (globalThis as any).fetch = jest.fn(
      (_url, {signal}) =>
        new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error('aborted')))),
    ) as any;
    reverseGeocode.mockResolvedValue([{district: '역삼동', street: '테헤란로', name: '테헤란로 123'}]);
    const result = getAddressName(37.5, 127.03);
    jest.advanceTimersByTime(5000);
    expect(await result).toBe('역삼동 테헤란로 123');
    jest.useRealTimers();
  });

  it('모두 실패하면 좌표 문자열 (고정 문구 저장 금지)', async () => {
    (globalThis as any).fetch = jest.fn().mockRejectedValue(new Error('offline')) as any;
    reverseGeocode.mockRejectedValue(new Error('offline'));
    expect(await getAddressName(37.123456, 127.654321)).toBe('37.12346, 127.65432');
  });
});
