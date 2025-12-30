import {StyleSheet, ColorSchemeName} from 'react-native';
import {Colors} from '@/styles/colors';

export const getStyles = (colorScheme: ColorSchemeName) => {
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  return StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: 50,
      paddingBottom: 50,
      paddingHorizontal: 60,
      width: '100%',
    },
    inputBox: {
      width: '100%',
      alignItems: 'center',
      gap: 20,
    },
    buttonBox: {
      width: '100%',
      alignItems: 'center',
      gap: 10,
    },
    textA: {
      fontSize: 18,
      color: theme.text,
    },
    textB: {
      fontSize: 15,
      color: theme.textSecondary,
      textDecorationLine: 'underline',
    },
    inputField: {
      alignSelf: 'stretch',
      backgroundColor: theme.inputBackground,
      borderColor: theme.inputBorder,
      borderWidth: 1,
      height: 50,
      padding: 15,
      borderRadius: 40,
      color: theme.text,
    },
    buttonA: {
      backgroundColor: theme.buttonPrimary,
      height: 50,
      padding: 10,
      marginBottom: 10,
      borderRadius: 40,
      justifyContent: 'center',
      alignItems: 'center',
      alignSelf: 'stretch',
    },
    buttonB: {
      backgroundColor: theme.buttonSecondary,
      borderColor: theme.buttonSecondaryBorder,
      borderWidth: 1,
      height: 50,
      padding: 10,
      marginBottom: 10,
      borderRadius: 40,
      justifyContent: 'center',
      alignItems: 'center',
      alignSelf: 'stretch',
    },
    buttonTextA: {
      color: 'white',
      fontSize: 16,
    },
    buttonTextB: {
      color: theme.buttonTextSecondary,
      fontSize: 16,
    },
    countryCodeBox: {
      alignSelf: 'stretch',
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
      backgroundColor: theme.inputBackground,
      borderColor: theme.inputBorder,
      borderWidth: 1,
      height: 50,
      paddingLeft: 15,
      borderRadius: 40,
    },
    picker: {
      width: 50,
      borderRightWidth: 1,
      height: 50,
      borderColor: theme.inputBorder,
      paddingLeft: 5,
      marginRight: 10,
      color: theme.text,
    },
    countryCodeText: {
      fontSize: 18,
      color: theme.text,
    },
    pickerBox: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
    },
    separator: {
      fontSize: 20,
      marginHorizontal: 10,
      color: theme.text,
    },
  });
};

// 기존 호환성을 위한 기본 스타일 (light mode)
export const styles = getStyles('light');
