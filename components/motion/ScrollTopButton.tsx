import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { ArrowUp } from 'lucide-react-native';
import { ScalePressable } from './MotionPrimitives';
import { useReducedMotion } from './useReducedMotion';
import { theme } from '../../theme';
import {
  MOTION_DURATION,
  MOTION_EASING,
  MOTION_SPRING,
  USE_NATIVE_DRIVER,
} from '../../theme/motion';

export interface ScrollTopButtonProps {
  visible: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * ScrollTopButton
 *
 * Minimal ink-and-silver floating control that springs into view once a
 * student scrolls deep into a feed or marketplace grid.
 */
export const ScrollTopButton: React.FC<ScrollTopButtonProps> = ({
  visible,
  onPress,
  style,
}) => {
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(visible ? 1 : 0)).current;

  useEffect(() => {
    if (reducedMotion) {
      progress.setValue(visible ? 1 : 0);
      return;
    }

    if (visible) {
      Animated.spring(progress, {
        toValue: 1,
        ...MOTION_SPRING.tactile,
      }).start();
    } else {
      Animated.timing(progress, {
        toValue: 0,
        duration: MOTION_DURATION.micro,
        easing: MOTION_EASING.tactile,
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start();
    }
  }, [visible, reducedMotion, progress]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 0],
  });

  const scale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.85, 1],
  });

  return (
    <Animated.View
      pointerEvents={visible ? 'auto' : 'none'}
      style={[
        styles.wrapper,
        {
          opacity: progress,
          transform: [{ translateY }, { scale }],
        },
        style,
      ]}
    >
      <ScalePressable
        onPress={onPress}
        pressedScale={0.92}
        contentStyle={styles.button}
        accessibilityRole="button"
        accessibilityLabel="Scroll to top"
      >
        <ArrowUp size={16} color="#FFFFFF" strokeWidth={2.3} />
      </ScalePressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    zIndex: 30,
  },
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#202027',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.modal,
  },
});
