import {View, useColorScheme} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {styles as S} from './Home.styles';
import {RootStackParamList} from '@/types/navigationTypes';
import {Colors} from '@/styles/colors';
import {Button} from '@/components/Button';
import {Wordmark} from '@/components/Wordmark';

export default function Home() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  return (
    <View style={[S.container, {backgroundColor: theme.background}]}>
      <View style={S.logoContainer}>
        <Wordmark />
      </View>
      <View style={S.buttonBox}>
        <Button variant="primary" onPress={() => navigation.navigate('Login')}>
          Sign In
        </Button>
        <Button
          variant="secondary"
          onPress={() => navigation.navigate('Email')}>
          Create on Account
        </Button>
      </View>
    </View>
  );
}
