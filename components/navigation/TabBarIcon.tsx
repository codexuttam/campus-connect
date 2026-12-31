import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ColorValue } from 'react-native';
import {
  Home,
  Compass,
  Plus,
  MessageSquare,
  User,
  LucideIcon,
} from 'lucide-react-native';
import { theme } from '../../theme';
import { MOTION_SPRING } from '../../theme/motion';

export type TabRouteName = 'index' | 'explore' | 'create' | 'chats' | 'profile';

export interface TabBarIconProps {
  name: TabRouteName;
  focused: boolean;
  color?: ColorValue | string;
  size?: number;
}

const routeIconMap: Record<TabRouteName, LucideIcon> = {
  index: Home,
  explore: Compass,
  create: Plus,
  chats: MessageSquare,
  profile: User,
};

export const TabBarIcon: React.FC<TabBarIconProps> = ({
  name,
  focused,
  color,
  size = theme.icons.sizes.tab,
}) => {
  const IconComponent = routeIconMap[name] || Home;
  const resolvedColor = color ?? (focused ? theme.colors.maroon : theme.colors.inactive);
  const scaleAnim = useRef(new Animated.Value(focused ? 1 : 0.94)).current;
  const indicatorAnim = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: focused ? 1.06 : 0.96,
        ...MOTION_SPRING.pop,
      }),
      Animated.spring(indicatorAnim, {
        toValue: focused ? 1 : 0,
        ...MOTION_SPRING.tactile,
      }),
    ]).start();
  }, [focused, scaleAnim, indicatorAnim]);

  if (name === 'create') {
    return (
      <Animated.View
        style={[
          styles.createPill,
          focused ? styles.createPillFocused : styles.createPillDefault,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <Plus
          size={18}
          color={focused ? '#FFFFFF' : theme.colors.maroon}
          strokeWidth={2.4}
        />
      </Animated.View>
    );
  }

  return (
    <View style={styles.outer}>
      <Animated.View
        style={[
          styles.container,
          focused && styles.containerFocused,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <IconComponent
          size={size - 1}
          color={resolvedColor as string}
          strokeWidth={focused ? theme.icons.strokeWidth.bold : theme.icons.strokeWidth.default}
        />
      </Animated.View>
      <Animated.View
        style={[
          styles.activeDot,
          {
            opacity: indicatorAnim,
            transform: [{ scaleX: indicatorAnim }],
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 13,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
  },
  containerFocused: {
    backgroundColor: theme.colors.maroonLight,
  },
  activeDot: {
    width: 14,
    height: 2,
    borderRadius: 1,
    backgroundColor: theme.colors.maroon,
    marginTop: 2,
  },
  createPill: {
    width: 38,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  createPillDefault: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
  },
  createPillFocused: {
    backgroundColor: theme.colors.maroon,
    borderColor: theme.colors.maroon,
  },
});
