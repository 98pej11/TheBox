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
    errorText: {
      marginTop: 8,
      color: theme.danger,
    },
    resendButton: {
      marginTop: 16,
    },
    resendText: {
      color: theme.textSecondary,
      textDecorationLine: 'underline',
    },
    pickerBox: {
      alignSelf: 'stretch',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
    },
  });
};
