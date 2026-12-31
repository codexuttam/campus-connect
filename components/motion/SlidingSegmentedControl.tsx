import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Animated,
  Pressable,
  StyleSheet,
  LayoutChangeEvent,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { AppText } from '../ui/AppText';
import { theme } from '../../theme';
import { MOTION_SPRING, USE_NATIVE_DRIVER } from '../../theme/motion';
import { useReducedMotion } from './useReducedMotion';

export interface SegmentOption<T extends string> {
  id: T;
  label: string;
  renderIcon?: (active: boolean) => React.ReactNode;
}

export interface SlidingSegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  selectedId: T;
  onSelect: (id: T) => void;
  style?: StyleProp<ViewStyle>;
}

const PADDING = 3;

/**
 * SlidingSegmentedControl
 *
 * Physics-driven segmented switcher with a gliding elevated pill indicator.
 * Measures its track dynamically so it adapts cleanly across mobile & web widths.
 */
export function SlidingSegmentedControl<T extends string>({
  options,
  selectedId,
  onSelect,
  style,
}: SlidingSegmentedControlProps<T>) {
  const reducedMotion = useReducedMotion();
  const [trackWidth, setTrackWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;
  const hasMeasured = useRef(false);

  const selectedIndex = Math.max(
    0,
    options.findIndex((opt) => opt.id === selectedId)
  );
  const segmentWidth =
    trackWidth > 0 ? (trackWidth - PADDING * 2) / Math.max(options.length, 1) : 0;

  useEffect(() => {
    if (segmentWidth <= 0) return;
    const target = selectedIndex * segmentWidth;

    if (!hasMeasured.current || reducedMotion) {
      hasMeasured.current = true;
      translateX.setValue(target);
      return;
    }

    Animated.spring(translateX, {
      toValue: target,
      ...MOTION_SPRING.tactile,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [selectedIndex, segmentWidth, reducedMotion, translateX]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const nextWidth = e.nativeEvent.layout.width;
    if (nextWidth > 0 && nextWidth !== trackWidth) {
      setTrackWidth(nextWidth);
    }
  };

  return (
    <View style={[styles.track, style]} onLayout={handleLayout}>
      {segmentWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.indicator,
            {
              width: segmentWidth,
              transform: [{ translateX }],
            },
          ]}
        />
      )}

      {options.map((opt) => {
        const isActive = opt.id === selectedId;
        return (
          <Pressable
            key={opt.id}
            onPress={() => onSelect(opt.id)}
            style={styles.segment}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            {opt.renderIcon ? opt.renderIcon(isActive) : null}
            <AppText
              variant="captionMedium"
              style={isActive ? styles.labelActive : styles.labelInactive}
              numberOfLines={1}
            >
              {opt.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: PADDING,
    position: 'relative',
  },
  indicator: {
    position: 'absolute',
    top: PADDING,
    bottom: PADDING,
    left: PADDING,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    ...theme.shadows.subtle,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 6,
    zIndex: 2,
  },
  labelInactive: {
    color: theme.colors.textSecondary,
  },
  labelActive: {
    color: theme.colors.maroon,
    fontWeight: '700',
  },
});
