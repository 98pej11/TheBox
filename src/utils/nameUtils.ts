import {t} from '@/i18n';

// 앱 전체가 '성이름'을 띄어쓰기 없이 붙여서 표시한다 (예: 박은정)
// 화면마다 `${lastName} ${firstName}` / `lastName + firstName`이 섞여 있어
// 이 함수 하나로 통일한다 — 새 화면에서도 직접 조합하지 말고 이걸 쓸 것

interface NameParts {
  lastName?: string | null;
  firstName?: string | null;
}

export const formatFullName = (person?: NameParts | null): string => {
  if (!person) return '';
  return `${person.lastName ?? ''}${person.firstName ?? ''}`.trim();
};

// 친구가 아닌 채팅 상대는 서버가 이름을 숨긴다 — 삭제와 차단을 구별하지 않고 같은 이름을 쓴다
export const formatChatPartnerName = (
  person: NameParts & {isFriend?: boolean},
): string => (person.isFriend === false ? t('알 수 없음') : formatFullName(person));
