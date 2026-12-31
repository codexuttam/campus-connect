import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import Svg, { Circle, Path, Rect, Line, G } from 'react-native-svg';
import { theme } from '../../theme';
import {
  MOTION_DURATION,
  MOTION_EASING,
  USE_NATIVE_DRIVER,
} from '../../theme/motion';
import { useReducedMotion } from '../motion/useReducedMotion';

export interface CollaborationMarkProps {
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * CollaborationMark
 *
 * Signature NIU Connect architectural orbital graphic.
 * Counter-rotating precision silver hairline rings, geometric scholar nexus,
 * and a softly breathing maroon diamond core.
 */
export const CollaborationMark: React.FC<CollaborationMarkProps> = ({
  size = 196,
  style,
}) => {
  const reducedMotion = useReducedMotion();
  const outerSpin = useRef(new Animated.Value(0)).current;
  const innerSpin = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) return;

    const outerLoop = Animated.loop(
      Animated.timing(outerSpin, {
        toValue: 1,
        duration: MOTION_DURATION.ambientOrbit * 1.4,
        easing: MOTION_EASING.linear,
        useNativeDriver: USE_NATIVE_DRIVER,
      })
    );

    const innerLoop = Animated.loop(
      Animated.timing(innerSpin, {
        toValue: 1,
        duration: MOTION_DURATION.ambientOrbit,
        easing: MOTION_EASING.linear,
        useNativeDriver: USE_NATIVE_DRIVER,
      })
    );

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 2100,
          easing: MOTION_EASING.ambient,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 2100,
          easing: MOTION_EASING.ambient,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );

    outerLoop.start();
    innerLoop.start();
    pulseLoop.start();

    return () => {
      outerLoop.stop();
      innerLoop.stop();
      pulseLoop.stop();
    };
  }, [outerSpin, innerSpin, pulse, reducedMotion]);

  const outerRotate = outerSpin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const innerRotate = innerSpin.interpolate({
    inputRange: [0, 1],
    outputRange: ['360deg', '0deg'],
  });

  const coreScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.96, 1.08],
  });

  const haloScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1.18],
  });

  const haloOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.22, 0.04],
  });

  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      {/* Layer 1: Outer precision compass orbit (clockwise) */}
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { transform: [{ rotate: reducedMotion ? '0deg' : outerRotate }] },
        ]}
      >
        <Svg width={size} height={size} viewBox="0 0 200 200" fill="none">
          <Circle
            cx="100"
            cy="100"
            r="92"
            stroke={theme.colors.borderStrong}
            strokeWidth="1"
            strokeDasharray="3 6"
          />
          {/* Orbital satellite dots */}
          <Circle cx="100" cy="8" r="3.2" fill={theme.colors.maroon} />
          <Circle cx="192" cy="100" r="2.2" fill={theme.colors.silver} />
          <Circle cx="100" cy="192" r="2.8" fill={theme.colors.burgundy} />
          <Circle cx="8" cy="100" r="2.2" fill={theme.colors.silver} />
        </Svg>
      </Animated.View>

      {/* Layer 2: Inner architectural calibration ring (counter-clockwise) */}
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { transform: [{ rotate: reducedMotion ? '0deg' : innerRotate }] },
        ]}
      >
        <Svg width={size} height={size} viewBox="0 0 200 200" fill="none">
          <Circle
            cx="100"
            cy="100"
            r="68"
            stroke={theme.colors.border}
            strokeWidth="1"
          />
          {/* Cardinal drafting ticks */}
          <Line x1="100" y1="27" x2="100" y2="35" stroke={theme.colors.maroon} strokeWidth="1.2" />
          <Line x1="100" y1="165" x2="100" y2="173" stroke={theme.colors.maroon} strokeWidth="1.2" />
          <Line x1="27" y1="100" x2="35" y2="100" stroke={theme.colors.silver} strokeWidth="1.2" />
          <Line x1="165" y1="100" x2="173" y2="100" stroke={theme.colors.silver} strokeWidth="1.2" />
        </Svg>
      </Animated.View>

      {/* Layer 3: Subtle breathing radial aura */}
      {!reducedMotion && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.auraRing,
            {
              width: size * 0.42,
              height: size * 0.42,
              borderRadius: size * 0.21,
              opacity: haloOpacity,
              transform: [{ scale: haloScale }],
            },
          ]}
        />
      )}

      {/* Layer 4: Static crisp scholar triangle nexus & nodes */}
      <Svg width={size} height={size} viewBox="0 0 200 200" fill="none">
        {/* Central elevated parchment disc */}
        <Circle
          cx="100"
          cy="100"
          r="54"
          fill={theme.colors.card}
          stroke={theme.colors.border}
          strokeWidth="1"
        />

        {/* Interconnected triangular nexus */}
        <G>
          <Path
            d="M100 62 L69 118 L131 118 Z"
            stroke={theme.colors.borderStrong}
            strokeWidth="1.25"
            fill="none"
          />
          <Path
            d="M100 62 L100 100 M69 118 L100 100 M131 118 L100 100"
            stroke={theme.colors.border}
            strokeWidth="1"
          />
        </G>

        {/* Node A: Academic Leadership (Deep Maroon) */}
        <Circle cx="100" cy="60" r="10.5" fill={theme.colors.maroon} />
        <Circle cx="100" cy="60" r="3.6" fill="#FFFFFF" />

        {/* Node B: Campus Societies (Burgundy) */}
        <Circle cx="68" cy="119" r="9.5" fill={theme.colors.burgundy} />
        <Circle cx="68" cy="119" r="3.2" fill="#FFFFFF" />

        {/* Node C: Research & Labs (Charcoal Ink) */}
        <Circle cx="132" cy="119" r="9.5" fill={theme.colors.textPrimary} />
        <Circle cx="132" cy="119" r="3.2" fill="#FFFFFF" />
      </Svg>

      {/* Layer 5: Breathing central NIU diamond core */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.coreCenter,
          { transform: [{ scale: reducedMotion ? 1 : coreScale }] },
        ]}
      >
        <Svg width={size * 0.16} height={size * 0.16} viewBox="0 0 28 28" fill="none">
          <Rect
            x="5"
            y="5"
            width="18"
            height="18"
            rx="3.5"
            transform="rotate(45 14 14)"
            fill={theme.colors.card}
            stroke={theme.colors.maroon}
            strokeWidth="2"
          />
          <Rect
            x="10.5"
            y="10.5"
            width="7"
            height="7"
            rx="1.5"
            transform="rotate(45 14 14)"
            fill={theme.colors.maroon}
          />
        </Svg>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  auraRing: {
    position: 'absolute',
    backgroundColor: theme.colors.maroon,
  },
  coreCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
