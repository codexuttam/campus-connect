import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Pressable,
  PressableProps,
  StyleProp,
  ViewStyle,
} from 'react-native';
import {
  MOTION_DURATION,
  MOTION_EASING,
  MOTION_SPRING,
  MOTION_STAGGER,
  USE_NATIVE_DRIVER,
} from '../../theme/motion';
import { useReducedMotion } from './useReducedMotion';

export interface RevealProps {
  children: React.ReactNode;
  /** Delay in ms before entrance starts */
  delay?: number;
  /** Convenience stagger index (automatically capped at maxDelay) */
  index?: number;
  /** Travel distance in px (kept restrained: 8-14px) */
  distance?: number;
  /** Entrance axis direction */
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  /** Subtle scale-in from 0.985 -> 1 */
  scaleIn?: boolean;
  duration?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Reveal
 *
 * Architectural fade + restrained directional glide using cubic-bezier(0.22, 1, 0.36, 1).
 * Designed to give pages a composed editorial cadence without feeling busy.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  delay,
  index = 0,
  distance = 10,
  direction = 'up',
  scaleIn = false,
  duration = MOTION_DURATION.reveal,
  style,
}) => {
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;

  const computedDelay =
    delay !== undefined
      ? delay
      : Math.min(index * MOTION_STAGGER.standard, MOTION_STAGGER.maxDelay);

  useEffect(() => {
    if (reducedMotion) {
      progress.setValue(1);
      return;
    }

    const anim = Animated.timing(progress, {
      toValue: 1,
      duration,
      delay: computedDelay,
      easing: MOTION_EASING.architectural,
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    anim.start();
    return () => anim.stop();
  }, [progress, computedDelay, duration, reducedMotion]);

  const translateStyle = (() => {
    if (reducedMotion || direction === 'none' || distance === 0) return [];
    const offset =
      direction === 'up' || direction === 'left' ? distance : -distance;
    const interpolated = progress.interpolate({
      inputRange: [0, 1],
      outputRange: [offset, 0],
    });
    if (direction === 'left' || direction === 'right') {
      return [{ translateX: interpolated }];
    }
    return [{ translateY: interpolated }];
  })();

  const scaleTransform =
    !reducedMotion && scaleIn
      ? [
          {
            scale: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0.98, 1],
            }),
          },
        ]
      : [];

  return (
    <Animated.View
      style={[
        {
          opacity: progress,
          transform: [...translateStyle, ...scaleTransform],
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
};

export interface PageTransitionViewProps {
  /** Change this key whenever a tab, module, or section switches */
  transitionKey: string;
  children: React.ReactNode;
  direction?: 'up' | 'left' | 'none';
  style?: StyleProp<ViewStyle>;
}

/**
 * PageTransitionView
 *
 * Smoothly transitions inner view switches (module tabs, admin views,
 * landing tabs, create modes, chat threads) with a brisk 240ms glide.
 */
export const PageTransitionView: React.FC<PageTransitionViewProps> = ({
  transitionKey,
  children,
  direction = 'up',
  style,
}) => {
  const reducedMotion = useReducedMotion();
  const anim = useRef(new Animated.Value(1)).current;
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (reducedMotion) {
      anim.setValue(1);
      return;
    }
    anim.setValue(0);
    const transition = Animated.timing(anim, {
      toValue: 1,
      duration: MOTION_DURATION.transition,
      easing: MOTION_EASING.architectural,
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    transition.start();
    return () => transition.stop();
  }, [transitionKey, anim, reducedMotion]);

  const transform = (() => {
    if (reducedMotion || direction === 'none') return [];
    const offset = anim.interpolate({
      inputRange: [0, 1],
      outputRange: [8, 0],
    });
    return direction === 'left'
      ? [{ translateX: offset }]
      : [{ translateY: offset }];
  })();

  return (
    <Animated.View style={[{ opacity: anim, transform }, style]}>
      {children}
    </Animated.View>
  );
};

export interface ScalePressableProps extends Omit<PressableProps, 'style'> {
  children: React.ReactNode;
  /** Pressed scale factor (defaults to a crisp 0.972) */
  pressedScale?: number;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

/**
 * ScalePressable
 *
 * Tactile spring-physics pressable for cards, nav tiles, chips, and actions.
 */
export const ScalePressable: React.FC<ScalePressableProps> = ({
  children,
  pressedScale = 0.972,
  style,
  contentStyle,
  disabled,
  onPressIn,
  onPressOut,
  ...rest
}) => {
  const reducedMotion = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn: PressableProps['onPressIn'] = (e) => {
    if (!disabled && !reducedMotion) {
      Animated.timing(scale, {
        toValue: pressedScale,
        duration: MOTION_DURATION.instant,
        easing: MOTION_EASING.tactile,
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start();
    }
    onPressIn?.(e);
  };

  const handlePressOut: PressableProps['onPressOut'] = (e) => {
    if (!reducedMotion) {
      Animated.spring(scale, {
        toValue: 1,
        ...MOTION_SPRING.tactile,
      }).start();
    }
    onPressOut?.(e);
  };

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        disabled={disabled}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={contentStyle}
        {...rest}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
};
