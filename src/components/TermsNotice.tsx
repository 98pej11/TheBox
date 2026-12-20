import React from 'react';
import {Linking, View} from 'react-native';
import {AppText} from '@/components/AppText';
import {TERMS_URL, PRIVACY_URL} from '@/apis/apiEndpoints';
import {t} from '@/i18n';

// 가입 화면 하단 약관 안내. 가입 요청이 termsAgreed: true를 보내므로 동의 문구를 함께 보여 준다
export function TermsNotice() {
  const link = (label: string, url: string) => (
    <AppText
      variant="body"
      color="secondary"
      accessibilityRole="link"
      style={{textDecorationLine: 'underline'}}
      onPress={() => Linking.openURL(url)}>
      {label}
    </AppText>
  );
  return (
    <View style={{alignItems: 'center', gap: 4}}>
      <AppText variant="body" color="secondary">
        {t('계속하면 아래 약관에 동의하게 됩니다.')}
      </AppText>
      <View style={{flexDirection: 'row', gap: 12}}>
        {link(t('이용약관'), TERMS_URL)}
        {link(t('개인정보처리방침'), PRIVACY_URL)}
      </View>
    </View>
  );
}
