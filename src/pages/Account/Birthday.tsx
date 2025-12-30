import {TouchableOpacity, View, Text, Alert, useColorScheme} from 'react-native';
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

export default observer(function Birthday() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const S = getStyles(colorScheme);
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;
  const [selectedYear, setSelectedYear] = useState('2000');
  const [selectedMonth, setSelectedMonth] = useState('1');
  const [selectedDay, setSelectedDay] = useState('1');

  const years = Array.from({length: 24}, (_, i) => 2000 + i);
  const months = Array.from({length: 12}, (_, i) => i + 1);
  const days = Array.from({length: 31}, (_, i) => i + 1);

  return (
    <KeyboardAvoidingWrapper>
      <View style={S.container}>
        <View style={S.inputBox}>
          <Text style={S.textA}>what's your birthday</Text>
          <View style={S.pickerBox}>
            <Picker
              selectedValue={selectedYear}
              onValueChange={itemValue => setSelectedYear(itemValue)}
              style={{width: '40%', color: theme.text}}>
              {years.map(year => (
                <Picker.Item
                  key={year}
                  label={year.toString()}
                  value={year.toString()}
                  color={theme.text}
                />
              ))}
            </Picker>
            <Text style={S.separator}>/</Text>
            <Picker
              selectedValue={selectedMonth}
              onValueChange={itemValue => setSelectedMonth(itemValue)}
              style={{width: '30%', color: theme.text}}>
              {months.map(month => (
                <Picker.Item
                  key={month}
                  label={month.toString()}
                  value={month.toString()}
                  color={theme.text}
                />
              ))}
            </Picker>
            <Text style={S.separator}>/</Text>
            <Picker
              selectedValue={selectedDay}
              onValueChange={itemValue => setSelectedDay(itemValue)}
              style={{width: '30%', color: theme.text}}>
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
          <TouchableOpacity
            style={S.buttonA}
            onPress={() => {
              console.log(accountStore.userInfo);
              accountStore.setSignUp();
              Alert.alert('Registration successful.');
              navigation.reset({
                index: 0,
                routes: [{name: 'Home'}],
              });
            }}>
            <Text style={S.buttonTextA}>Continue</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingWrapper>
  );
});
