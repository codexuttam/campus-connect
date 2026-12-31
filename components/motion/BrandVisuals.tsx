import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import Svg, { Path, Rect, Circle, Line, G } from 'react-native-svg';
import { theme } from '../../theme';
import {
  MOTION_DURATION,
  MOTION_EASING,
  USE_NATIVE_DRIVER,
} from '../../theme/motion';
import { useReducedMotion } from './useReducedMotion';

/* ============================================================================
 * 1. NiuCrestMark — Bespoke architectural lozenge monogram for NIU Connect
 * ============================================================================ */

export interface NiuCrestMarkProps {
  size?: number;
  animated?: boolean;
  inverted?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * NiuCrestMark
 *
 * Precision architectural diamond emblem inspired by university seals and
 * Swiss geometric typography. Features concentric beveled lozenges and
 * compass registration ticks.
 */
export const NiuCrestMark: React.FC<NiuCrestMarkProps> = ({
  size = 28,
  animated = false,
  inverted = false,
  style,
}) => {
  const reducedMotion = useReducedMotion();
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const breatheAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!animated || reducedMotion) return;

    const spinLoop = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: MOTION_DURATION.ambientOrbit,
        easing: MOTION_EASING.linear,
        useNativeDriver: USE_NATIVE_DRIVER,
      })
    );

    const breatheLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(breatheAnim, {
          toValue: 1.06,
          duration: 1800,
          easing: MOTION_EASING.ambient,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(breatheAnim, {
          toValue: 1,
          duration: 1800,
          easing: MOTION_EASING.ambient,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );

    spinLoop.start();
    breatheLoop.start();
    return () => {
      spinLoop.stop();
      breatheLoop.stop();
    };
  }, [animated, reducedMotion, rotateAnim, breatheAnim]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const primaryFill = inverted ? '#FFFFFF' : theme.colors.maroon;
  const innerStroke = inverted ? 'rgba(100,20,38,0.28)' : 'rgba(255,255,255,0.38)';
  const coreFill = inverted ? theme.colors.maroon : '#FFFFFF';
  const tickColor = inverted ? 'rgba(255,255,255,0.45)' : theme.colors.silver;

  return (
    <View style={[styles.crestWrap, { width: size, height: size }, style]}>
      {animated && !reducedMotion && (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { transform: [{ rotate: spin }] },
          ]}
        >
          <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
            <Circle
              cx="24"
              cy="24"
              r="22"
              stroke={tickColor}
              strokeWidth="0.9"
              strokeDasharray="2 5"
            />
          </Svg>
        </Animated.View>
      )}
      <Animated.View
        style={{
          transform: [{ scale: animated && !reducedMotion ? breatheAnim : 1 }],
        }}
      >
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          {/* Outer faceted lozenge */}
          <Path
            d="M24 4L44 24L24 44L4 24L24 4Z"
            fill={primaryFill}
          />
          {/* Inner precision engraved hairline */}
          <Path
            d="M24 10L38 24L24 38L10 24L24 10Z"
            stroke={innerStroke}
            strokeWidth="1.2"
          />
          {/* Cardinal micro-ticks */}
          <Line x1="24" y1="6.5" x2="24" y2="9.5" stroke={innerStroke} strokeWidth="1" />
          <Line x1="24" y1="38.5" x2="24" y2="41.5" stroke={innerStroke} strokeWidth="1" />
          <Line x1="6.5" y1="24" x2="9.5" y2="24" stroke={innerStroke} strokeWidth="1" />
          <Line x1="38.5" y1="24" x2="41.5" y2="24" stroke={innerStroke} strokeWidth="1" />
          {/* Core center facet */}
          <Rect
            x="20"
            y="20"
            width="8"
            height="8"
            rx="1.6"
            transform="rotate(45 24 24)"
            fill={coreFill}
          />
        </Svg>
      </Animated.View>
    </View>
  );
};

/* ============================================================================
 * 2. KineticPulseDot — Live radar pulse for active sessions & notifications
 * ============================================================================ */

export interface KineticPulseDotProps {
  color?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export const KineticPulseDot: React.FC<KineticPulseDotProps> = ({
  color = theme.colors.maroon,
  size = 8,
  style,
}) => {
  const reducedMotion = useReducedMotion();
  const ring = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) return;
    const loop = Animated.loop(
      Animated.timing(ring, {
        toValue: 1,
        duration: MOTION_DURATION.pulse,
        easing: MOTION_EASING.architectural,
        useNativeDriver: USE_NATIVE_DRIVER,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [ring, reducedMotion]);

  const scale = ring.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 2.5],
  });
  const opacity = ring.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [0.55, 0.14, 0],
  });

  const frameSize = size * 2.4;

  return (
    <View
      style={[
        {
          width: frameSize,
          height: frameSize,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      {!reducedMotion && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
            opacity,
            transform: [{ scale }],
          }}
        />
      )}
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
};

/* ============================================================================
 * 3. HolographicSheen — Diagonal specular light sweep for ID & Pass cards
 * ============================================================================ */

export interface HolographicSheenProps {
  /** Tint of the metallic light sweep */
  tint?: string;
  /** Sweep interval duration in ms */
  duration?: number;
}

export const HolographicSheen: React.FC<HolographicSheenProps> = ({
  tint = 'rgba(255, 255, 255, 0.18)',
  duration = MOTION_DURATION.sheenSweep,
}) => {
  const reducedMotion = useReducedMotion();
  const translate = useRef(new Animated.Value(-240)).current;

  useEffect(() => {
    if (reducedMotion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(1400),
        Animated.timing(translate, {
          toValue: 560,
          duration,
          easing: MOTION_EASING.ambient,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(translate, {
          toValue: -240,
          duration: 0,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [translate, duration, reducedMotion]);

  if (reducedMotion) return null;

  return (
    <View style={styles.sheenContainer} pointerEvents="none">
      <Animated.View
        style={[
          styles.sheenBand,
          {
            backgroundColor: tint,
            transform: [{ translateX: translate }, { rotate: '24deg' }],
          },
        ]}
      />
    </View>
  );
};

/* ============================================================================
 * 4. ArchitecturalGridBackdrop — Ultra-subtle Swiss drafting grid & crosshairs
 * ============================================================================ */

export interface ArchitecturalGridBackdropProps {
  stroke?: string;
  opacity?: number;
}

export const ArchitecturalGridBackdrop: React.FC<ArchitecturalGridBackdropProps> = ({
  stroke = theme.colors.maroon,
  opacity = 0.06,
}) => {
  return (
    <View style={styles.backdropFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice">
        <G stroke={stroke} strokeOpacity={opacity} strokeWidth="0.75">
          {/* Vertical architectural columns */}
          <Line x1="50" y1="0" x2="50" y2="240" />
          <Line x1="120" y1="0" x2="120" y2="240" />
          <Line x1="200" y1="0" x2="200" y2="240" />
          <Line x1="280" y1="0" x2="280" y2="240" />
          <Line x1="350" y1="0" x2="350" y2="240" />
          {/* Horizontal baselines */}
          <Line x1="0" y1="60" x2="400" y2="60" />
          <Line x1="0" y1="120" x2="400" y2="120" />
          <Line x1="0" y1="180" x2="400" y2="180" />
          {/* Geometric precision compass arc */}
          <Circle cx="330" cy="40" r="88" fill="none" strokeDasharray="3 5" />
          <Circle cx="330" cy="40" r="52" fill="none" />
          {/* Registration crosshairs */}
          <Path d="M116 60 H124 M120 56 V64" strokeWidth="1.1" strokeOpacity={opacity * 1.9} />
          <Path d="M276 180 H284 M280 176 V184" strokeWidth="1.1" strokeOpacity={opacity * 1.9} />
          <Path d="M46 180 H54 M50 176 V184" strokeWidth="1.1" strokeOpacity={opacity * 1.9} />
        </G>
      </Svg>
    </View>
  );
};

/* ============================================================================
 * 5. KineticLoadingMark — Bespoke geometric NIU spinner (replaces OS wheel)
 * ============================================================================ */

export interface KineticLoadingMarkProps {
  size?: number;
  color?: string;
}

export const KineticLoadingMark: React.FC<KineticLoadingMarkProps> = ({
  size = 28,
  color = theme.colors.maroon,
}) => {
  const reducedMotion = useReducedMotion();
  const spinAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0.75)).current;

  useEffect(() => {
    if (reducedMotion) return;
    const spinLoop = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 1500,
        easing: MOTION_EASING.linear,
        useNativeDriver: USE_NATIVE_DRIVER,
      })
    );
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 750,
          easing: MOTION_EASING.ambient,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.72,
          duration: 750,
          easing: MOTION_EASING.ambient,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    spinLoop.start();
    pulseLoop.start();
    return () => {
      spinLoop.stop();
      pulseLoop.stop();
    };
  }, [spinAnim, pulseAnim, reducedMotion]);

  const rotate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={[styles.crestWrap, { width: size, height: size }]}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { transform: [{ rotate: reducedMotion ? '0deg' : rotate }] },
        ]}
      >
        <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <Circle
            cx="18"
            cy="18"
            r="15"
            stroke={theme.colors.border}
            strokeWidth="2"
          />
          <Path
            d="M18 3 A15 15 0 0 1 33 18"
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </Svg>
      </Animated.View>
      <Animated.View style={{ opacity: pulseAnim, transform: [{ scale: pulseAnim }] }}>
        <Svg width={size * 0.48} height={size * 0.48} viewBox="0 0 16 16" fill="none">
          <Path d="M8 1L15 8L8 15L1 8L8 1Z" fill={color} />
        </Svg>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  crestWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  sheenContainer: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  sheenBand: {
    position: 'absolute',
    top: -60,
    bottom: -60,
    width: 68,
  },
  backdropFill: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
});
