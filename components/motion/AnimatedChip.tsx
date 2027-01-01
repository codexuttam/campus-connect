import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { AppText } from '../ui/AppText';
import { theme } from '../../theme';
import {
  MOTION_DURATION,
  MOTION_EASING,
  MOTION_SPRING,
  USE_NATIVE_DRIVER,
} from '../../theme/motion';
import { useReducedMotion } from './useReducedMotion';

export interface AnimatedChipProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * AnimatedChip
 *
 * Minimal tactile filter/category pill with spring press physics and crisp
 * hairline borders. Keeps horizontal filter strips across NIU Connect uniform.
 */
export const AnimatedChip: React.FC<AnimatedChipProps> = ({
  label,
  selected = false,
  onPress,
  leadingIcon,
  trailingIcon,
  compact = false,
  style,
}) => {
  const reducedMotion = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const prevSelected = useRef(selected);

  useEffect(() => {
    if (selected && !prevSelected.current && !reducedMotion) {
      scale.setValue(0.94);
      Animated.spring(scale, {
        toValue: 1,
        ...MOTION_SPRING.pop,
      }).start();
    }
    prevSelected.current = selected;
  }, [selected, reducedMotion, scale]);

  const handlePressIn = () => {
    if (reducedMotion) return;
    Animated.timing(scale, {
      toValue: 0.94,
      duration: MOTION_DURATION.instant,
      easing: MOTION_EASING.tactile,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  };

  const handlePressOut = () => {
    if (reducedMotion) return;
    Animated.spring(scale, {
      toValue: 1,
      ...MOTION_SPRING.tactile,
    }).start();
  };

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        hitSlop={4}
        accessibilityRole="tab"
        accessibilityState={{ selected }}
        style={[
          styles.chip,
          compact && styles.chipCompact,
          selected ? styles.chipSelected : styles.chipUnselected,
        ]}
      >
        {leadingIcon}
        <AppText
          variant="captionMedium"
          style={[
            styles.label,
            compact && styles.labelCompact,
            selected ? styles.labelSelected : styles.labelUnselected,
          ]}
        >
          {label}
        </AppText>
        {trailingIcon}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 6.5,
    borderRadius: theme.radius.full,
    borderWidth: 1,
  },
  chipCompact: {
    paddingHorizontal: 10.5,
    paddingVertical: 5,
  },
  chipUnselected: {
    backgroundColor: theme.colors.card,
    borderColor: theme.colors.border,
  },
  chipSelected: {
    backgroundColor: theme.colors.maroon,
    borderColor: theme.colors.maroon,
  },
  label: {
    fontSize: 12,
  },
  labelCompact: {
    fontSize: 11,
  },
  labelUnselected: {
    color: theme.colors.textSecondary,
  },
  labelSelected: {
    color: '#FFFFFF',
    fontFamily: theme.fontFamilies.sans.semiBold,
  },
});
