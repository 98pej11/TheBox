/**
 * 이름 표기 회귀 테스트
 *
 * 화면마다 `${lastName} ${firstName}` / `lastName + firstName`이 섞여 있어
 * formatFullName 하나로 통일했다. 띄어쓰기가 다시 끼어들면 여기서 잡는다.
 */
import {formatFullName, formatChatPartnerName} from '../src/utils/nameUtils';

describe('formatFullName', () => {
  it('성과 이름을 띄어쓰기 없이 붙인다', () => {
    expect(formatFullName({lastName: '박', firstName: '은정'})).toBe('박은정');
  });

  it('한쪽만 있으면 있는 쪽만 쓴다', () => {
    expect(formatFullName({lastName: '박', firstName: ''})).toBe('박');
    expect(formatFullName({lastName: '', firstName: '은정'})).toBe('은정');
  });

  it.each([
    ['null', null],
    ['undefined', undefined],
  ])('사람이 %s이면 빈 문자열', (_l, person) => {
    expect(formatFullName(person as any)).toBe('');
  });

  it('필드가 null/undefined여도 터지지 않는다', () => {
    expect(formatFullName({lastName: null, firstName: undefined})).toBe('');
    expect(formatFullName({lastName: null, firstName: '은정'})).toBe('은정');
    expect(formatFullName({} as any)).toBe('');
  });

  it('앞뒤 공백은 잘라낸다', () => {
    expect(formatFullName({lastName: '박 ', firstName: ' 은정 '})).toBe('박  은정');
  });

  it('영문 이름도 같은 규칙으로 붙는다 (서버가 성/이름을 나눠 주므로)', () => {
    expect(formatFullName({lastName: 'Park', firstName: 'Eunjung'})).toBe(
      'ParkEunjung',
    );
  });
});

describe('formatChatPartnerName', () => {
  it('친구가 아니면(isFriend: false) 이름 대신 "알 수 없음"', () => {
    expect(formatChatPartnerName({isFriend: false, lastName: null, firstName: null})).toBe('알 수 없음');
  });

  it('친구이거나 값이 없으면 이름 그대로', () => {
    expect(formatChatPartnerName({isFriend: true, lastName: '김', firstName: '지수'})).toBe('김지수');
    expect(formatChatPartnerName({lastName: '김', firstName: '지수'})).toBe('김지수');
  });
});
