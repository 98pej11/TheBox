import * as Location from 'expo-location';
import {formatGeocodedAddress, getAddressName} from '../src/utils/locationUtils';

jest.mock('expo-location', () => ({reverseGeocodeAsync: jest.fn()}));

const reverseGeocode = Location.reverseGeocodeAsync as jest.Mock;

describe('formatGeocodedAddress', () => {
  const base = {district: null, street: null, name: null} as any;

  it('street가 name에 포함되면 한 번만 표시 (iOS)', () => {
    expect(
      formatGeocodedAddress({...base, district: '역삼동', street: '테헤란로', name: '테헤란로 123'}),
    ).toBe('역삼동 테헤란로 123');
  });

  it('name이 번지만 오면 그대로 이어 붙임 (Android)', () => {
    expect(
      formatGeocodedAddress({...base, district: '역삼동', street: '테헤란로', name: '123'}),
    ).toBe('역삼동 테헤란로 123');
  });

  it('name과 street가 같으면 한 번만 표시', () => {
    expect(formatGeocodedAddress({...base, street: '테헤란로', name: '테헤란로'})).toBe('테헤란로');
  });

  it('주소 안에 원래 반복되는 단어는 지우지 않음', () => {
    expect(formatGeocodedAddress({...base, street: '1길', name: '1길 1'})).toBe('1길 1');
    expect(formatGeocodedAddress({...base, district: '역삼동', name: '1 1'})).toBe('역삼동 1 1');
  });

  it('단어 일부만 겹치면 지우지 않음', () => {
    expect(formatGeocodedAddress({...base, street: '테헤란', name: '테헤란로 123'})).toBe(
      '테헤란 테헤란로 123',
    );
  });

  it('기기 언어가 영어여도 같은 규칙', () => {
    expect(formatGeocodedAddress({...base, street: 'Teheran-ro', name: 'Teheran-ro 123'})).toBe(
      'Teheran-ro 123',
    );
  });

  it('값이 없으면 빈 문자열', () => {
    expect(formatGeocodedAddress(undefined)).toBe('');
    expect(formatGeocodedAddress(base)).toBe('');
    expect(formatGeocodedAddress({...base, street: '  '})).toBe('');
  });
});

describe('getAddressName', () => {
  beforeEach(() => reverseGeocode.mockReset());

  it('기기 역지오코딩 결과를 정리해서 반환', async () => {
    reverseGeocode.mockResolvedValue([{district: '역삼동', street: '테헤란로', name: '테헤란로 123'}]);
    expect(await getAddressName(37.5, 127.03)).toBe('역삼동 테헤란로 123');
    expect(reverseGeocode).toHaveBeenCalledWith({latitude: 37.5, longitude: 127.03});
  });

  it('결과가 비어 있으면 좌표 문자열', async () => {
    reverseGeocode.mockResolvedValue([]);
    expect(await getAddressName(37.123456, 127.654321)).toBe('37.12346, 127.65432');
  });

  it('실패하면 좌표 문자열 (고정 문구 저장 금지)', async () => {
    reverseGeocode.mockRejectedValue(new Error('offline'));
    expect(await getAddressName(37.123456, 127.654321)).toBe('37.12346, 127.65432');
  });
});
