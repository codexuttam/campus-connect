import React, { useEffect, useRef } from 'react';
import { Animated, StyleProp, ViewStyle } from 'react-native';
import { MOTION_EASING, USE_NATIVE_DRIVER } from '../../theme/motion';
import { useReducedMotion } from './useReducedMotion';

export interface ShakeViewProps {
  /** Increment this counter (> 0) to trigger a damped horizontal recoil shake. */
  trigger: number;
  amplitude?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

/**
 * ShakeView
 *
 * Tactile horizontal recoil micro-interaction for rejected passcodes,
 * rate-limited actions, or RBAC denials. Respects system reduced-motion settings.
 */
export const ShakeView: React.FC<ShakeViewProps> = ({
  trigger,
  amplitude = 10,
  style,
  children,
}) => {
  const reducedMotion = useReducedMotion();
  const translateX = useRef(new Animated.Value(0)).current;
  const lastTrigger = useRef(trigger);

  useEffect(() => {
    if (trigger <= 0 || trigger === lastTrigger.current) return;
    lastTrigger.current = trigger;

    if (reducedMotion) return;

    translateX.setValue(0);
    Animated.sequence([
      Animated.timing(translateX, {
        toValue: -amplitude,
        duration: 48,
        easing: MOTION_EASING.tactile,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(translateX, {
        toValue: amplitude * 0.85,
        duration: 56,
        easing: MOTION_EASING.tactile,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(translateX, {
        toValue: -amplitude * 0.55,
        duration: 54,
        easing: MOTION_EASING.tactile,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(translateX, {
        toValue: amplitude * 0.3,
        duration: 50,
        easing: MOTION_EASING.tactile,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(translateX, {
        toValue: 0,
        duration: 52,
        easing: MOTION_EASING.architectural,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [trigger, amplitude, reducedMotion, translateX]);

  return (
    <Animated.View style={[style, { transform: [{ translateX }] }]}>
      {children}
    </Animated.View>
  );
};
