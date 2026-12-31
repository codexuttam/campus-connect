import React, { useRef, useState, useEffect, ComponentRef } from 'react';
import {
  View,
  Animated,
  TextInput,
  StyleSheet,
  Pressable,
  Platform,
  NativeSyntheticEvent,
} from 'react-native';
import { theme } from '../../theme';
import {
  MOTION_EASING,
  MOTION_SPRING,
  USE_NATIVE_DRIVER,
} from '../../theme/motion';
import { AppText } from '../ui/AppText';

export interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (otp: string) => void;
  hasError?: boolean;
  disabled?: boolean;
}

type TextInputInstance = ComponentRef<typeof TextInput>;

const OtpDigitCell: React.FC<{
  digit: string;
  isFocused: boolean;
  hasError: boolean;
  disabled: boolean;
  index: number;
  length: number;
  inputRef: (ref: TextInputInstance | null) => void;
  onPress: () => void;
  onChangeText: (text: string) => void;
  onKeyPress: (e: NativeSyntheticEvent<{ key: string }>) => void;
  onFocus: () => void;
  onBlur: () => void;
}> = ({
  digit,
  isFocused,
  hasError,
  disabled,
  index,
  length,
  inputRef,
  onPress,
  onChangeText,
  onKeyPress,
  onFocus,
  onBlur,
}) => {
  const popScale = useRef(new Animated.Value(1)).current;
  const cursorOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (digit) {
      popScale.setValue(0.88);
      Animated.spring(popScale, {
        toValue: 1,
        ...MOTION_SPRING.pop,
      }).start();
    }
  }, [digit, popScale]);

  useEffect(() => {
    if (!isFocused || digit) {
      cursorOpacity.setValue(0);
      return;
    }
    cursorOpacity.setValue(1);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(cursorOpacity, {
          toValue: 0.15,
          duration: 520,
          easing: MOTION_EASING.ambient,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(cursorOpacity, {
          toValue: 1,
          duration: 520,
          easing: MOTION_EASING.ambient,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isFocused, digit, cursorOpacity]);

  const isFilled = Boolean(digit);

  return (
    <Animated.View style={[styles.boxOuter, { transform: [{ scale: popScale }] }]}>
      <Pressable
        onPress={onPress}
        style={[
          styles.box,
          isFilled && styles.boxFilled,
          isFocused && styles.boxFocused,
          hasError && styles.boxError,
          disabled && styles.boxDisabled,
        ]}
        accessibilityRole="none"
      >
        <TextInput
          ref={inputRef}
          value={digit}
          onChangeText={onChangeText}
          onKeyPress={onKeyPress}
          onFocus={onFocus}
          onBlur={onBlur}
          keyboardType="number-pad"
          maxLength={length}
          editable={!disabled}
          selectTextOnFocus
          style={styles.hiddenInput}
          accessibilityLabel={`Verification digit ${index + 1}`}
        />
        <AppText
          variant="h2"
          style={[
            styles.digitText,
            hasError && styles.digitTextError,
            isFocused && styles.digitTextFocused,
          ]}
        >
          {digit}
        </AppText>
        {isFocused && !digit ? (
          <Animated.View style={[styles.cursor, { opacity: cursorOpacity }]} />
        ) : null}
      </Pressable>
    </Animated.View>
  );
};

export const OtpInput: React.FC<OtpInputProps> = ({
  length = 6,
  value = '',
  onChange,
  hasError = false,
  disabled = false,
}) => {
  const inputRefs = useRef<Array<TextInputInstance | null>>([]);
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);

  useEffect(() => {
    inputRefs.current = inputRefs.current.slice(0, length);
  }, [length]);

  const digits = value.split('').slice(0, length);
  while (digits.length < length) {
    digits.push('');
  }

  const handleChangeText = (text: string, index: number) => {
    if (disabled) return;
    const cleaned = text.replace(/[^0-9]/g, '');

    if (cleaned.length > 1) {
      const pastedDigits = cleaned.slice(0, length);
      onChange(pastedDigits);
      const nextFocus = Math.min(pastedDigits.length, length - 1);
      inputRefs.current[nextFocus]?.focus();
      return;
    }

    const newDigits = [...digits];
    newDigits[index] = cleaned;
    onChange(newDigits.join(''));

    if (cleaned && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (
    e: NativeSyntheticEvent<{ key: string }>,
    index: number
  ) => {
    if (e.nativeEvent.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        const newDigits = [...digits];
        newDigits[index - 1] = '';
        onChange(newDigits.join(''));
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const handleBoxPress = (index: number) => {
    if (disabled) return;
    inputRefs.current[index]?.focus();
  };

  return (
    <View style={styles.container}>
      <View style={styles.boxesRow}>
        {digits.map((digit, index) => (
          <OtpDigitCell
            key={index}
            digit={digit}
            index={index}
            length={length}
            isFocused={focusedIndex === index}
            hasError={hasError}
            disabled={disabled}
            inputRef={(ref) => {
              inputRefs.current[index] = ref;
            }}
            onPress={() => handleBoxPress(index)}
            onChangeText={(text) => handleChangeText(text, index)}
            onKeyPress={(e) => handleKeyPress(e, index)}
            onFocus={() => setFocusedIndex(index)}
            onBlur={() => setFocusedIndex(-1)}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: theme.spacing.lg,
    alignItems: 'center',
  },
  boxesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 340,
    gap: 8,
  },
  boxOuter: {
    flex: 1,
  },
  box: {
    height: 54,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#202027',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  boxFilled: {
    borderColor: theme.colors.maroon,
    backgroundColor: '#FFFFFF',
  },
  boxFocused: {
    borderColor: theme.colors.maroon,
    borderWidth: 1.6,
    backgroundColor: '#FFFFFF',
  },
  boxError: {
    borderColor: theme.colors.error,
    borderWidth: 1.5,
    backgroundColor: theme.colors.errorLight,
  },
  boxDisabled: {
    opacity: 0.5,
    backgroundColor: theme.colors.surface,
  },
  hiddenInput: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    opacity: 0,
    fontSize: 24,
    textAlign: 'center',
  },
  digitText: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fontFamilies.sans.bold,
  },
  digitTextFocused: {
    color: theme.colors.maroon,
  },
  digitTextError: {
    color: theme.colors.error,
  },
  cursor: {
    width: 2,
    height: 22,
    borderRadius: 1,
    backgroundColor: theme.colors.maroon,
    position: 'absolute',
  },
});
