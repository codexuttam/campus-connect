import React, { useState, useEffect } from 'react';
import { Tabs, Redirect, usePathname } from 'expo-router';
import { Platform, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabBarIcon, TabRouteName } from '../../components/navigation/TabBarIcon';
import { theme } from '../../theme';
import { useAuth } from '../../hooks/useAuth';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const { status, isInitialized } = useAuth();
  const [unreadChatsCount, setUnreadChatsCount] = useState<number>(2);

  useEffect(() => {
    AsyncStorage.getItem('campusconnect.chats.v2')
      .then((raw) => {
        if (!raw) return;
        const threads = JSON.parse(raw);
        if (Array.isArray(threads)) {
          const total = threads.reduce(
            (sum: number, t: { unreadCount?: number }) => sum + (t.unreadCount || 0),
            0
          );
          setUnreadChatsCount(total);
        }
      })
      .catch(() => {});
  }, [pathname]);

  // Guard protected tabs routes against unauthenticated or incomplete states
  if (isInitialized && status !== 'fully_onboarded') {
    if (status === 'unauthenticated') {
      return <Redirect href="/(auth)/welcome" />;
    }
    if (status === 'registration_incomplete') {
      return <Redirect href="/(auth)/onboarding" />;
    }
    if (status === 'email_verification_pending') {
      return <Redirect href="/(auth)/verify-email" />;
    }
    if (status === 'college_verification_pending') {
      return <Redirect href="/(auth)/college-status" />;
    }
  }

  // Ensure adequate height considering safe area insets
  const tabHeight = 60 + Math.max(insets.bottom, 10);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.maroon,
        tabBarInactiveTintColor: theme.colors.inactive,
        tabBarStyle: [
          styles.tabBar,
          {
            height: tabHeight,
            paddingBottom: Math.max(insets.bottom, 8),
            paddingTop: 6,
          },
        ],
        tabBarItemStyle: styles.tabItem,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name="index" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarLabel: 'Explore',
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name="explore" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'Create',
          tabBarLabel: 'Create',
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name="create" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="chats"
        options={{
          title: 'Messages',
          tabBarLabel: 'Messages',
          tabBarBadge: unreadChatsCount > 0 ? unreadChatsCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: theme.colors.maroon,
            color: '#FFFFFF',
            fontSize: 10,
            fontWeight: '700',
          },
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name="chats" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon name="profile" focused={focused} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: theme.colors.card,
    borderTopColor: theme.colors.border,
    borderTopWidth: 1,
    elevation: 0,
    ...Platform.select({
      ios: {
        shadowColor: '#302B28',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.03,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
      default: {},
    }),
  },
  tabItem: {
    paddingVertical: 2,
  },
  tabLabel: {
    fontFamily: theme.fontFamilies.sans.medium,
    fontSize: 10.5,
    letterSpacing: 0.15,
    marginTop: 2,
  },
});
