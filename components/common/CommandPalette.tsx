import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Animated,
  StyleSheet,
  Modal,
  TextInput,
  Pressable,
  ScrollView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Search,
  Home,
  Compass,
  BookOpen,
  Plus,
  Code2,
  Calendar,
  Video,
  Users,
  MessageSquare,
  Bell,
  Bookmark,
  User,
  Shield,
  Globe,
  X,
  CornerDownLeft,
} from 'lucide-react-native';
import { AppText } from '../ui/AppText';
import { NiuCrestMark } from '../motion';
import { theme } from '../../theme';
import { MOTION_SPRING, USE_NATIVE_DRIVER } from '../../theme/motion';

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  section: 'Student' | 'Actions' | 'Portals';
  route: string;
  keywords: string;
  icon: React.ComponentType<{ size?: number; color?: string }>;
}

const COMMAND_ITEMS: CommandItem[] = [
  {
    id: 'home',
    title: 'Home Dashboard',
    subtitle: 'NIU campus feed, stories & polls',
    section: 'Student',
    route: '/(tabs)',
    keywords: 'feed home dashboard posts polls',
    icon: Home,
  },
  {
    id: 'explore',
    title: 'Explore & Discovery',
    subtitle: 'Students, projects, clubs & campus search',
    section: 'Student',
    route: '/(tabs)/explore',
    keywords: 'explore discover students clubs projects',
    icon: Compass,
  },
  {
    id: 'books',
    title: 'NIU Book Exchange',
    subtitle: 'Browse textbooks, notes & campus gear',
    section: 'Student',
    route: '/marketplace',
    keywords: 'book exchange marketplace buy sell textbooks',
    icon: BookOpen,
  },
  {
    id: 'hackathons',
    title: 'Hackathons & Team Builder',
    subtitle: "NIU CodeSprint '26, SIH & Find Teammates",
    section: 'Student',
    route: '/campus/hackathons',
    keywords: 'hackathon codesprint sih teammates squad',
    icon: Code2,
  },
  {
    id: 'events',
    title: 'Events Calendar & Passes',
    subtitle: 'Campus talks, schedules & Digital Event Passes',
    section: 'Student',
    route: '/campus/events',
    keywords: 'events calendar schedule rsvp pass',
    icon: Calendar,
  },
  {
    id: 'webinars',
    title: 'Webinars & Speaker Series',
    subtitle: 'Live faculty & industry sessions',
    section: 'Student',
    route: '/campus/webinars',
    keywords: 'webinar speaker session talk',
    icon: Video,
  },
  {
    id: 'communities',
    title: 'NIU Communities',
    subtitle: 'Coding Club, AI/ML Study Group & societies',
    section: 'Student',
    route: '/campus/communities',
    keywords: 'communities societies clubs groups',
    icon: Users,
  },
  {
    id: 'chats',
    title: 'Direct Messages',
    subtitle: 'Student chats & Book Exchange inquiries',
    section: 'Student',
    route: '/(tabs)/chats',
    keywords: 'messages chat dm inbox sellers',
    icon: MessageSquare,
  },
  {
    id: 'notifications',
    title: 'Activity & Notifications',
    subtitle: 'Unread replies, invites & campus alerts',
    section: 'Student',
    route: '/notifications',
    keywords: 'notifications activity alerts unread',
    icon: Bell,
  },
  {
    id: 'saved',
    title: 'Saved Bookmarks',
    subtitle: 'Bookmarked posts, projects & listings',
    section: 'Student',
    route: '/saved-bookmarks',
    keywords: 'saved bookmarks reading list',
    icon: Bookmark,
  },
  {
    id: 'profile',
    title: 'Student Profile & Digital ID',
    subtitle: 'Verified NIU ID card, bio & skills',
    section: 'Student',
    route: '/(tabs)/profile',
    keywords: 'profile id card erp skills settings',
    icon: User,
  },
  {
    id: 'create-post',
    title: 'Create Campus Post',
    subtitle: 'Publish an update, photo, or poll',
    section: 'Actions',
    route: '/(tabs)/create',
    keywords: 'new create post publish poll',
    icon: Plus,
  },
  {
    id: 'sell-book',
    title: 'List a Book or Item',
    subtitle: 'Sell, exchange, or give away on NIU campus',
    section: 'Actions',
    route: '/marketplace/create',
    keywords: 'sell list book exchange free giveaway',
    icon: Plus,
  },
  {
    id: 'my-listings',
    title: 'My Book Listings',
    subtitle: 'Manage your active, reserved, and sold items',
    section: 'Actions',
    route: '/marketplace/my-listings',
    keywords: 'my listings manage books sold active',
    icon: BookOpen,
  },
  {
    id: 'saved-books',
    title: 'Saved Book Exchange Items',
    subtitle: 'View your bookmarked textbooks and campus gear',
    section: 'Actions',
    route: '/marketplace/saved',
    keywords: 'saved books marketplace bookmarks',
    icon: Bookmark,
  },
  {
    id: 'careers',
    title: 'Careers & Placements',
    subtitle: 'NIU Placement Cell internships & research grants',
    section: 'Student',
    route: '/campus/careers',
    keywords: 'careers internships placements jobs erp',
    icon: Globe,
  },
  {
    id: 'resources',
    title: 'Academic Resources & PYQs',
    subtitle: 'Semester papers, lab manuals & lecture slides',
    section: 'Student',
    route: '/campus/resources',
    keywords: 'pyq notes resources slides syllabus library',
    icon: BookOpen,
  },
  {
    id: 'landing',
    title: 'Public Website Preview',
    subtitle: 'NIU Connect landing, features & about',
    section: 'Portals',
    route: '/landing',
    keywords: 'landing public website marketing',
    icon: Globe,
  },
  {
    id: 'admin',
    title: 'Admin Portal',
    subtitle: 'Moderation queue, analytics & CSV exports',
    section: 'Portals',
    route: '/admin',
    keywords: 'admin portal moderation users analytics csv',
    icon: Shield,
  },
];

export const CommandPalette: React.FC = () => {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState('');
  const dialogScale = useRef(new Animated.Value(0.96)).current;
  const dialogOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    dialogScale.setValue(0.96);
    dialogOpacity.setValue(0);
    Animated.parallel([
      Animated.spring(dialogScale, {
        toValue: 1,
        ...MOTION_SPRING.sheet,
      }),
      Animated.timing(dialogOpacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [visible, dialogScale, dialogOpacity]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setVisible((prev) => !prev);
      } else if (e.key === 'Escape') {
        setVisible(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMAND_ITEMS;
    return COMMAND_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.includes(q)
    );
  }, [query]);

  const handleSelect = (item: CommandItem) => {
    setVisible(false);
    setQuery('');
    router.push(item.route as any);
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => setVisible(false)}
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.dismissLayer} onPress={() => setVisible(false)} />
        <Animated.View
          style={[
            styles.dialog,
            {
              opacity: dialogOpacity,
              transform: [{ scale: dialogScale }],
            },
          ]}
        >
          {/* Search Input Row */}
          <View style={styles.searchRow}>
            <Search size={18} color={theme.colors.maroon} />
            <TextInput
              style={styles.input}
              placeholder="Jump to NIU module, create post, or switch portal..."
              placeholderTextColor={theme.colors.textMuted}
              value={query}
              onChangeText={setQuery}
              autoFocus
              onSubmitEditing={() => {
                if (filtered.length > 0) handleSelect(filtered[0]);
              }}
            />
            <Pressable
              onPress={() => setVisible(false)}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close command palette"
            >
              <X size={16} color={theme.colors.textSecondary} />
            </Pressable>
          </View>

          {/* Results List */}
          <ScrollView style={styles.resultsScroll} keyboardShouldPersistTaps="handled">
            {filtered.length === 0 ? (
              <View style={styles.emptyBox}>
                <AppText variant="bodySmall" color="muted">
                  No matching NIU Connect destinations for “{query}”.
                </AppText>
              </View>
            ) : (
              filtered.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => handleSelect(item)}
                    style={({ pressed }) => [
                      styles.resultRow,
                      idx === 0 && styles.resultRowFirst,
                      pressed && styles.resultRowPressed,
                    ]}
                  >
                    <View style={styles.iconBox}>
                      <Icon size={16} color={theme.colors.maroon} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppText variant="bodySmallMedium" color="primary">
                        {item.title}
                      </AppText>
                      <AppText variant="caption" color="secondary" numberOfLines={1}>
                        {item.subtitle}
                      </AppText>
                    </View>
                    <View style={styles.sectionBadge}>
                      <AppText variant="caption" style={styles.sectionBadgeText}>
                        {item.section}
                      </AppText>
                    </View>
                  </Pressable>
                );
              })
            )}
          </ScrollView>

          {/* Footer Hint */}
          <View style={styles.footer}>
            <View style={styles.footerHint}>
              <CornerDownLeft size={12} color={theme.colors.textMuted} />
              <AppText variant="caption" color="muted">
                Enter to jump · Esc to close
              </AppText>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <NiuCrestMark size={16} />
              <AppText variant="captionMedium" style={{ color: theme.colors.maroon, fontSize: 11 }}>
                NIU Connect ⌘K
              </AppText>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(32, 32, 39, 0.52)',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: 16,
  },
  dismissLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  dialog: {
    width: '100%',
    maxWidth: 540,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: '#FFFFFF',
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: theme.colors.textPrimary,
    fontFamily: theme.fontFamilies.sans.regular,
  },
  closeBtn: {
    padding: 4,
  },
  resultsScroll: {
    maxHeight: 380,
    padding: 8,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
  },
  resultRowFirst: {
    backgroundColor: theme.colors.surface,
  },
  resultRowPressed: {
    backgroundColor: theme.colors.maroonLight,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.maroonLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  sectionBadgeText: {
    fontSize: 10.5,
    color: theme.colors.textSecondary,
  },
  emptyBox: {
    paddingVertical: 28,
    alignItems: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  footerHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
