import React, {useEffect, useRef, useState} from 'react';
import {observer} from 'mobx-react-lite';
import {Animated, Keyboard, Platform, StyleSheet, TouchableOpacity, View, useColorScheme} from 'react-native';
import {AppText} from '@/components/AppText';
import {getTheme, Colors, StaticColors} from '@/styles/colors';
import {toastStore} from '@/stores/toastStore';

// 하단 Footer(약 100px) 위에 띄운다. 키보드가 올라와 있으면 키보드 위로.
const FOOTER_OFFSET = 110;

export const Toast = observer(() => {
  const toast = toastStore.current;
  const opacity = useRef(new Animated.Value(0)).current;
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const isDark = useColorScheme() === 'dark';
  const theme = getTheme(isDark ? 'dark' : 'light');

  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const s = Keyboard.addListener(showEvt, e => setKeyboardHeight(e.endCoordinates.height));
    const h = Keyboard.addListener(hideEvt, () => setKeyboardHeight(0));
    return () => {
      s.remove();
      h.remove();
    };
  }, []);

  useEffect(() => {
    if (toast) {
      opacity.setValue(0);
      Animated.timing(opacity, {toValue: 1, duration: 180, useNativeDriver: true}).start();
    }
  }, [toast?.id, opacity]);

  if (!toast) return null;

  // 화면과 반대 톤 — 라이트/다크 어디서든 배경과 확실히 구분되도록
  const bg = theme.text;
  const fg = theme.background;
  const actionColor = isDark ? Colors.light.brand : Colors.dark.accent;
  const bottom = keyboardHeight > 0 ? keyboardHeight + 12 : FOOTER_OFFSET;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[styles.wrapper, {bottom, opacity}]}
      accessibilityLiveRegion="polite">
      <View style={[styles.toast, {backgroundColor: bg}]} accessibilityRole="alert">
        <AppText style={[styles.message, {color: fg}]} numberOfLines={2}>
          {toast.message}
        </AppText>
        {toast.actionLabel ? (
          <TouchableOpacity
            onPress={toastStore.pressAction}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
            accessibilityRole="button">
            <AppText style={[styles.action, {color: actionColor}]}>{toast.actionLabel}</AppText>
          </TouchableOpacity>
        ) : null}
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 9998,
    alignItems: 'center',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    maxWidth: 480,
    alignSelf: 'stretch',
    shadowColor: StaticColors.shadow,
    shadowOpacity: 0.2,
    shadowOffset: {width: 0, height: 4},
    shadowRadius: 10,
    elevation: 8,
  },
  message: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  action: {
    fontSize: 14,
    fontWeight: '700',
  },
});
