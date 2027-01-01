import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { AppText } from '../ui/AppText';
import { theme } from '../../theme';
import { MOTION_EASING } from '../../theme/motion';
import { useReducedMotion } from './useReducedMotion';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export interface CharacterRingProps {
  current: number;
  max: number;
  size?: number;
}

/**
 * CharacterRing
 *
 * Minimal SVG radial gauge replacing noisy "142/500" text counters in composers.
 * Reveals remaining character count numerically only when approaching or over limit.
 */
export const CharacterRing: React.FC<CharacterRingProps> = ({
  current,
  max,
  size = 22,
}) => {
  const reducedMotion = useReducedMotion();
  const strokeWidth = 2.2;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;

  const ratio = Math.min(current / Math.max(max, 1), 1);
  const targetOffset = circumference * (1 - ratio);
  const remaining = max - current;
  const isOver = remaining < 0;
  const isNear = remaining <= 60;

  const dashAnim = useRef(new Animated.Value(targetOffset)).current;

  useEffect(() => {
    if (reducedMotion) {
      dashAnim.setValue(targetOffset);
      return;
    }
    Animated.timing(dashAnim, {
      toValue: targetOffset,
      duration: 160,
      easing: MOTION_EASING.tactile,
      useNativeDriver: false,
    }).start();
  }, [targetOffset, reducedMotion, dashAnim]);

  const strokeColor = isOver
    ? theme.colors.error
    : isNear
    ? theme.colors.warning
    : theme.colors.maroon;

  const center = size / 2;

  return (
    <View style={styles.row}>
      {isNear && (
        <AppText
          variant="captionMedium"
          style={[
            styles.remainingText,
            { color: isOver ? theme.colors.error : theme.colors.warning },
          ]}
        >
          {remaining}
        </AppText>
      )}
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <G rotation="-90" origin={`${center}, ${center}`}>
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={theme.colors.border}
            strokeWidth={strokeWidth}
            fill="none"
          />
          {current > 0 && (
            <AnimatedCircle
              cx={center}
              cy={center}
              r={radius}
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashAnim}
              fill="none"
            />
          )}
        </G>
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  remainingText: {
    fontSize: 11,
  },
});
