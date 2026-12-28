import {View, useColorScheme} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {Picker} from '@react-native-picker/picker';

import {getStyles} from './Create.styles';
import {RootStackParamList} from '@/types/navigationTypes';
import {useState} from 'react';
import {accountStore} from '@/stores/accountStore';
import {observer} from 'mobx-react-lite';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';
import {Colors} from '@/styles/colors';
import {Button} from '@/components/Button';
import {AppText} from '@/components/AppText';
import {showToast} from '@/stores/toastStore';
import {t} from '@/i18n';

// 서버는 14세 미만만 거절하고 과거 연도는 막지 않아, 앱에서 1900년부터로 제한한다
const MIN_YEAR = 1900;

const daysInMonth = (year: string, month: string) =>
  new Date(Number(year), Number(month), 0).getDate();

export default observer(function Birthday() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const S = getStyles(colorScheme);
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const [selectedYear, setSelectedYear] = useState('2000');
  const [selectedMonth, setSelectedMonth] = useState('1');
  const [selectedDay, setSelectedDay] = useState('1');
  const [submitting, setSubmitting] = useState(false);

  const currentYear = new Date().getFullYear();
  const years = Array.from(
    {length: currentYear - MIN_YEAR + 1},
    (_, i) => MIN_YEAR + i,
  );
  const months = Array.from({length: 12}, (_, i) => i + 1);
  // 2월 31일처럼 없는 날짜가 나오지 않게 연·월에 맞는 일 수만 보여준다
  const dayCount = daysInMonth(selectedYear, selectedMonth);
  const days = Array.from({length: dayCount}, (_, i) => i + 1);

  const clampDay = (year: string, month: string) => {
    const max = daysInMonth(year, month);
    if (Number(selectedDay) > max) {
      setSelectedDay(String(max));
    }
  };

  const handleSignUp = async () => {
    if (submitting) {
      return;
    }
    // 고른 생년월일을 가입 요청(birthDay)에 넣는다 — 저장하지 않으면 서버가 400으로 거절한다
    const month = selectedMonth.padStart(2, '0');
    const day = selectedDay.padStart(2, '0');
    accountStore.userInfo.birthday = `${selectedYear}-${month}-${day}`;

    setSubmitting(true);
    try {
      await accountStore.setSignUp();
      showToast(t('가입을 환영해요!'));
      navigation.reset({
        index: 0,
        routes: [{name: 'Home'}],
      });
    } catch (error: any) {
      if (error?.response?.data?.code === 'BLOCKED_WORD') {
        showToast(t('이름에 사용할 수 없는 표현이 있어요'));
        navigation.navigate('Name');
        return;
      }
      // 흔한 비밀번호 등 서버만 아는 거절 사유는 서버 문구를 그대로 보여준다
      showToast(error?.response?.data?.error || error?.response?.data?.message ||
          t('가입에 실패했습니다. 잠시 후 다시 시도해 주세요.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingWrapper>
      <View style={S.container}>
        <View style={S.inputBox}>
          <AppText variant="title">{t('생일을 알려주세요')}</AppText>
          <View style={S.pickerBox}>
            <Picker
              selectedValue={selectedYear}
              onValueChange={itemValue => {
                setSelectedYear(itemValue);
                clampDay(itemValue, selectedMonth);
              }}
              // 연도(4자리)가 "20..."처럼 잘리지 않게 가장 넓은 칸을 준다
              style={{flex: 1.4, color: theme.text}}>
              {years.map(year => (
                <Picker.Item
                  key={year}
                  label={year.toString()}
                  value={year.toString()}
                  color={theme.text}
                />
              ))}
            </Picker>
            <AppText variant="title" style={{marginHorizontal: 4}}>/</AppText>
            <Picker
              selectedValue={selectedMonth}
              onValueChange={itemValue => {
                setSelectedMonth(itemValue);
                clampDay(selectedYear, itemValue);
              }}
              style={{flex: 1, color: theme.text}}>
              {months.map(month => (
                <Picker.Item
                  key={month}
                  label={month.toString()}
                  value={month.toString()}
                  color={theme.text}
                />
              ))}
            </Picker>
            <AppText variant="title" style={{marginHorizontal: 4}}>/</AppText>
            <Picker
              selectedValue={selectedDay}
              onValueChange={itemValue => setSelectedDay(itemValue)}
              style={{flex: 1, color: theme.text}}>
              {days.map(day => (
                <Picker.Item
                  key={day}
                  label={day.toString()}
                  value={day.toString()}
                  color={theme.text}
                />
              ))}
            </Picker>
          </View>
        </View>
        <View style={S.buttonBox}>
          <Button variant="primary" disabled={submitting} onPress={handleSignUp}>
            {t('계속')}
          </Button>
        </View>
      </View>
    </KeyboardAvoidingWrapper>
  );
});
