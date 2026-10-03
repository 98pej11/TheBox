import {TouchableOpacity, View, Text, useColorScheme} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {styles as S} from './Home.styles';
import {RootStackParamList} from '@/types/navigationTypes';
import {Colors} from '@/styles/colors';

import Logo from '@/statics/icons/Feed/logo.svg';

export default function Home() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  return (
    <View style={[S.container, {backgroundColor: theme.background}]}>
      <View style={S.logoContainer}>
        <Logo fill={theme.text} color={theme.text} />
      </View>
      <View style={S.buttonBox}>
        <TouchableOpacity
          style={[S.buttonA, {backgroundColor: theme.brand}]}
          onPress={() => navigation.navigate('Login')}>
          <Text style={[S.buttonTextA, {color: theme.onBrand}]}>Sign In</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            S.buttonB,
            {
              backgroundColor: theme.buttonSecondary,
              borderColor: theme.buttonSecondaryBorder,
            },
          ]}
          onPress={() => navigation.navigate('Email')}>
          <Text style={[S.buttonTextB, {color: theme.buttonTextSecondary}]}>
            Create on Account
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
