import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Animated,
  StyleSheet,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { AppText } from '../ui/AppText';
import { theme } from '../../theme';
import {
  MOTION_DURATION,
  MOTION_EASING,
  USE_NATIVE_DRIVER,
} from '../../theme/motion';
import { useReducedMotion } from './useReducedMotion';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/* ============================================================================
 * 1. AnimatedProgressBar — Smooth horizontal bar (Polls, Capacity, Dossier)
 * ============================================================================ */

export interface AnimatedProgressBarProps {
  /** Value between 0 and 100 */
  percent: number;
  height?: number;
  trackColor?: string;
  fillColor?: string;
  borderRadius?: number;
  delay?: number;
  style?: StyleProp<ViewStyle>;
}

export const AnimatedProgressBar: React.FC<AnimatedProgressBarProps> = ({
  percent,
  height = 6,
  trackColor = theme.colors.surface,
  fillColor = theme.colors.maroon,
  borderRadius = 999,
  delay = 80,
  style,
}) => {
  const reducedMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, percent));
  const widthAnim = useRef(new Animated.Value(reducedMotion ? clamped : 0)).current;

  useEffect(() => {
    if (reducedMotion) {
      widthAnim.setValue(clamped);
      return;
    }
    const anim = Animated.timing(widthAnim, {
      toValue: clamped,
      duration: MOTION_DURATION.chart,
      delay,
      easing: MOTION_EASING.architectural,
      useNativeDriver: false,
    });
    anim.start();
    return () => anim.stop();
  }, [clamped, delay, reducedMotion, widthAnim]);

  const animatedWidth = widthAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View
      style={[
        {
          height,
          backgroundColor: trackColor,
          borderRadius,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <Animated.View
        style={{
          height: '100%',
          width: animatedWidth,
          backgroundColor: fillColor,
          borderRadius,
        }}
      />
    </View>
  );
};

/* ============================================================================
 * 2. AnimatedBarColumn — Staggered vertical telemetry column (Admin Charts)
 * ============================================================================ */

export interface AnimatedBarColumnProps {
  percent: number;
  index?: number;
  fillColor?: string;
  trackColor?: string;
  barWidth?: number;
}

export const AnimatedBarColumn: React.FC<AnimatedBarColumnProps> = ({
  percent,
  index = 0,
  fillColor = theme.colors.maroon,
  trackColor = theme.colors.surface,
  barWidth = 22,
}) => {
  const reducedMotion = useReducedMotion();
  const clamped = Math.max(4, Math.min(100, percent));
  const heightAnim = useRef(new Animated.Value(reducedMotion ? clamped : 0)).current;

  useEffect(() => {
    if (reducedMotion) {
      heightAnim.setValue(clamped);
      return;
    }
    const anim = Animated.timing(heightAnim, {
      toValue: clamped,
      duration: MOTION_DURATION.chart,
      delay: 70 + index * 55,
      easing: MOTION_EASING.architectural,
      useNativeDriver: false,
    });
    anim.start();
    return () => anim.stop();
  }, [clamped, index, reducedMotion, heightAnim]);

  const animatedHeight = heightAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View
      style={{
        width: barWidth,
        height: 112,
        backgroundColor: trackColor,
        borderRadius: 6,
        justifyContent: 'flex-end',
        overflow: 'hidden',
      }}
    >
      <Animated.View
        style={{
          width: '100%',
          height: animatedHeight,
          backgroundColor: fillColor,
          borderRadius: 6,
        }}
      />
    </View>
  );
};

/* ============================================================================
 * 3. AnimatedDonutGauge — Precision SVG stroke-sweep gauge (Admin / Profile)
 * ============================================================================ */

export interface AnimatedDonutGaugeProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  label?: string;
  sublabel?: string;
}

export const AnimatedDonutGauge: React.FC<AnimatedDonutGaugeProps> = ({
  percent,
  size = 122,
  strokeWidth = 9,
  color = theme.colors.maroon,
  trackColor = theme.colors.surface,
  label,
  sublabel,
}) => {
  const reducedMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference * (1 - clamped / 100);

  const dashAnim = useRef(
    new Animated.Value(reducedMotion ? targetOffset : circumference)
  ).current;

  useEffect(() => {
    if (reducedMotion) {
      dashAnim.setValue(targetOffset);
      return;
    }
    const anim = Animated.timing(dashAnim, {
      toValue: targetOffset,
      duration: 850,
      delay: 120,
      easing: MOTION_EASING.architectural,
      useNativeDriver: false,
    });
    anim.start();
    return () => anim.stop();
  }, [targetOffset, reducedMotion, dashAnim]);

  const center = size / 2;

  return (
    <View style={[styles.donutWrap, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Outer architectural hairline index ring */}
        <Circle
          cx={center}
          cy={center}
          r={radius + strokeWidth * 0.72}
          stroke={theme.colors.border}
          strokeWidth={0.8}
          strokeDasharray="2 4"
          fill="none"
        />
        <G rotation="-90" origin={`${center}, ${center}`}>
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={trackColor}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <AnimatedCircle
            cx={center}
            cy={center}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashAnim}
            fill="none"
          />
        </G>
      </Svg>
      <View style={styles.donutCenter}>
        <AppText variant="h2" serif style={{ color, lineHeight: 24 }}>
          {label ?? `${Math.round(clamped)}%`}
        </AppText>
        {sublabel ? (
          <AppText variant="caption" color="secondary" style={{ fontSize: 10.5 }}>
            {sublabel}
          </AppText>
        ) : null}
      </View>
    </View>
  );
};

/* ============================================================================
 * 4. AnimatedCounter — Smooth numeric count-up for KPIs & Campus Stats
 * ============================================================================ */

export interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  formatCommas?: boolean;
  variant?: 'display' | 'h1' | 'h2' | 'h3' | 'bodyMedium';
  serif?: boolean;
  style?: StyleProp<TextStyle>;
  delay?: number;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  prefix = '',
  suffix = '',
  formatCommas = true,
  variant = 'h2',
  serif = true,
  style,
  delay = 80,
}) => {
  const reducedMotion = useReducedMotion();
  const animVal = useRef(new Animated.Value(reducedMotion ? value : 0)).current;
  const [displayValue, setDisplayValue] = useState(reducedMotion ? value : 0);

  useEffect(() => {
    if (reducedMotion) {
      setDisplayValue(value);
      return;
    }

    const listenerId = animVal.addListener(({ value: current }) => {
      setDisplayValue(Math.round(current));
    });

    const anim = Animated.timing(animVal, {
      toValue: value,
      duration: MOTION_DURATION.counter,
      delay,
      easing: MOTION_EASING.architectural,
      useNativeDriver: false,
    });
    anim.start();

    return () => {
      anim.stop();
      animVal.removeListener(listenerId);
    };
  }, [value, delay, reducedMotion, animVal]);

  const formatted = formatCommas
    ? displayValue.toLocaleString('en-IN')
    : String(displayValue);

  return (
    <AppText variant={variant} serif={serif} style={style}>
      {prefix}
      {formatted}
      {suffix}
    </AppText>
  );
};

/* ============================================================================
 * 5. ShimmerBlock — Metallic pearl scanning skeleton surface
 * ============================================================================ */

export interface ShimmerBlockProps {
  width?: number | `${number}%`;
  height?: number;
  aspectRatio?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

export const ShimmerBlock: React.FC<ShimmerBlockProps> = ({
  width = '100%',
  height,
  aspectRatio,
  borderRadius = 6,
  style,
}) => {
  const reducedMotion = useReducedMotion();
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: MOTION_DURATION.shimmer / 2,
          easing: MOTION_EASING.ambient,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: MOTION_DURATION.shimmer / 2,
          easing: MOTION_EASING.ambient,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reducedMotion]);

  const opacity = reducedMotion
    ? 0.65
    : pulse.interpolate({
        inputRange: [0, 1],
        outputRange: [0.45, 0.92],
      });

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          aspectRatio,
          borderRadius,
          backgroundColor: theme.colors.surface,
          opacity,
        },
        style,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  donutWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  donutCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
