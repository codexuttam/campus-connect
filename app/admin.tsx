import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Switch,
  useWindowDimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Flag,
  Compass,
  Code2,
  Video,
  Calendar,
  BookOpen,
  ClipboardList,
  Megaphone,
  BarChart3,
  KeyRound,
  Settings,
  Search,
  Plus,
  Check,
  X,
  Download,
  ArrowLeft,
  Lock,
  Delete,
} from 'lucide-react-native';
import { ScreenContainer } from '../components/common/ScreenContainer';
import { AppText } from '../components/ui/AppText';
import { AppAvatar } from '../components/ui/AppAvatar';
import { AppBadge } from '../components/ui/AppBadge';
import { AppButton } from '../components/ui/AppButton';
import {
  AnimatedChip,
  AnimatedProgressBar,
  ArchitecturalGridBackdrop,
  NiuCrestMark,
  KineticPulseDot,
  PageTransitionView,
  Reveal,
  ScalePressable,
  ShakeView,
  AnimatedCounter,
  AnimatedBarColumn,
  AnimatedDonutGauge,
  SlidingSegmentedControl,
} from '../components/motion';
import { parseCapacityRatio } from '../features/campus/utils/capacity';
import { useAuth } from '../hooks/useAuth';
import { SlidingRateLimiter, isDevRuntime } from '../services/security';
import { useUIStore } from '../store/useUIStore';
import { theme } from '../theme';
import { showAlert } from '../services/dialog';
import { AdminSection, AuditLogEntry } from '../features/admin/types';
import {
  INITIAL_USERS,
  INITIAL_POST_MODERATION,
  INITIAL_BOOK_MODERATION,
  INITIAL_AUDIT_LOG,
} from '../features/admin/data/adminSeedData';
import { downloadOrShareCsv } from '../features/admin/utils/csvExport';

const ADMIN_NAV: { id: AdminSection; label: string; icon: any }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'verification', label: 'Student Verification', icon: ShieldCheck },
  { id: 'moderation', label: 'Moderation', icon: Flag },
  { id: 'communities', label: 'Communities', icon: Compass },
  { id: 'hackathons', label: 'Hackathons', icon: Code2 },
  { id: 'webinars', label: 'Webinars', icon: Video },
  { id: 'events', label: 'Events & Sessions', icon: Calendar },
  { id: 'books', label: 'Book Exchange', icon: BookOpen },
  { id: 'registrations', label: 'Registrations', icon: ClipboardList },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'roles', label: 'Roles & Permissions', icon: KeyRound },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const ADMIN_STEP_UP_PIN = '2427';
const adminPinLimiter = new SlidingRateLimiter({
  maxAttempts: 4,
  windowMs: 120_000,
  lockoutMs: 60_000,
});

export default function AdminPortalScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 920;
  const { role, isOrganizerOrAdmin, switchDevRole } = useAuth();

  const [isGateUnlocked, setIsGateUnlocked] = useState(false);
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [shakeCount, setShakeCount] = useState(0);

  const [section, setSection] = useState<AdminSection>('dashboard');
  const [users, setUsers] = useState(INITIAL_USERS);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleTab, setUserRoleTab] = useState<'All' | 'Student' | 'Organizer' | 'Admin'>('All');

  const [postQueue, setPostQueue] = useState(INITIAL_POST_MODERATION);
  const [postModTab, setPostModTab] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [bookQueue, setBookQueue] = useState(INITIAL_BOOK_MODERATION);
  const [bookModTab, setBookModTab] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [autoModeration, setAutoModeration] = useState(true);
  const [erpVerificationRequired, setErpVerificationRequired] = useState(true);

  const [verifications, setVerifications] = useState([
    { name: 'Divya Chauhan', erp: 'NIU-25-15108', branch: 'B.Tech CSE (AI/ML) • 1st Year', state: 'pending' as 'pending' | 'verified' },
    { name: 'Harshvardhan Rao', erp: 'NIU-24-14944', branch: 'BBA • 2nd Year', state: 'pending' as 'pending' | 'verified' },
  ]);

  const [adminCommunities, setAdminCommunities] = useState([
    { name: 'NIU Coding Club', members: '1,242', posts: '3,890', status: 'Active' },
    { name: 'AI/ML Study Group', members: '846', posts: '2,114', status: 'Active' },
    { name: 'Cricket @ NIU', members: '642', posts: '1,376', status: 'Active' },
    { name: 'Books & Resources', members: '510', posts: '980', status: 'Active' },
    { name: 'Design & Creative', members: '398', posts: '601', status: 'Inactive' },
  ]);

  const [announcements, setAnnouncements] = useState([
    { id: 'an-1', title: 'Winter Break Notice', body: 'University winter recess begins 24 Dec 2025. Hostels remain open for hackathon finalists.', time: 'Published • 2h ago' },
    { id: 'an-2', title: 'IEEE Week – Schedule Update', body: 'Closing keynote shifted to Main Auditorium at 11:00 AM.', time: 'Published • 1 day ago' },
    { id: 'an-3', title: 'Library Timings Extended', body: 'Central Library reading halls open until 11:00 PM during exam weeks.', time: 'Published • 3 days ago' },
  ]);
  const [showAnnouncementForm, setShowAnnouncementForm] = useState(false);
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnBody, setNewAnnBody] = useState('');

  const [adminHackathons, setAdminHackathons] = useState([
    { title: "NIU CodeSprint '26", meta: '5 - 6 Dec 2025 • 24 Hr Hackathon', reg: 'Registrations: 412 / 500', status: 'Active' },
    { title: 'Hackemon 2.0', meta: '20 - 21 Jan 2026 • Inter-College', reg: 'Registrations: 189 / 300', status: 'Upcoming' },
    { title: 'SIH Internal Round', meta: '15 Dec 2025 • NIU Campus', reg: 'Registrations: 76 / 100', status: 'Open' },
  ]);
  const [showHackForm, setShowHackForm] = useState(false);
  const [newHackTitle, setNewHackTitle] = useState('');
  const [newHackDate, setNewHackDate] = useState('');

  const [adminWebinars, setAdminWebinars] = useState([
    { title: 'AI in Real World', meta: '8 Dec 2025, 4:00 PM • Speaker: Dr. R. Kulkarni', status: 'Live Soon' },
    { title: 'Career in Product & AI', meta: '14 Dec 2025, 5:00 PM • Speaker: PM @ Microsoft', status: 'Scheduled' },
    { title: 'Research with LLMs', meta: '21 Dec 2025, 4:00 PM • Registered: 430 / 600', status: 'Scheduled' },
  ]);
  const [showWebinarForm, setShowWebinarForm] = useState(false);
  const [newWebinarTitle, setNewWebinarTitle] = useState('');
  const [newWebinarSpeaker, setNewWebinarSpeaker] = useState('');

  const [adminEvents, setAdminEvents] = useState([
    { title: 'Tech Talk Series #3', meta: '10 Dec 2025, 2:00 PM • Seminar Hall • Registered: 356', status: 'Open' },
    { title: 'IEEE Week – Closing Session', meta: '20 Dec 2025, 11:00 AM • Auditorium • Registered: 921', status: 'Open' },
    { title: 'Alumni Interaction', meta: '27 Dec 2025, 4:00 PM • Online • Registered: 268', status: 'Scheduled' },
  ]);
  const [showEventForm, setShowEventForm] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventMeta, setNewEventMeta] = useState('');

  const [adminRegistrations, setAdminRegistrations] = useState([
    { name: "NIU CodeSprint '26", reg: '412', cap: '500', status: 'Open' },
    { name: 'AI in Real World (Webinar)', reg: '745', cap: '1,000', status: 'Open' },
    { name: 'Tech Talk Series #3', reg: '356', cap: '400', status: 'Open' },
    { name: 'IEEE Week – Closing Session', reg: '921', cap: '1,200', status: 'Open' },
  ]);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOG);
  const [adminHydrated, setAdminHydrated] = useState(false);

  const appendAudit = (action: string, target: string) => {
    const entry = {
      id: `log-${Date.now()}`,
      action,
      target,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setAuditLog((prev) => [entry, ...prev].slice(0, 20));
  };

  const exportCsvFile = async (filename: string, headers: string[], rows: string[][]) => {
    const mode = await downloadOrShareCsv(filename, headers, rows);
    appendAudit(mode === 'downloaded' ? 'Exported CSV Report' : 'Shared CSV Report', filename);
    if (mode === 'downloaded') {
      showAlert('CSV Downloaded', `Saved ${filename} (${rows.length} rows).`);
    }
  };

  // Hydrate persisted Admin Portal state on mount
  useEffect(() => {
    AsyncStorage.getItem('niuconnect.adminPortal.v1')
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.users)) setUsers(parsed.users);
        if (Array.isArray(parsed.postQueue)) setPostQueue(parsed.postQueue);
        if (Array.isArray(parsed.bookQueue)) setBookQueue(parsed.bookQueue);
        if (Array.isArray(parsed.verifications)) setVerifications(parsed.verifications);
        if (Array.isArray(parsed.adminCommunities)) setAdminCommunities(parsed.adminCommunities);
        if (Array.isArray(parsed.announcements)) setAnnouncements(parsed.announcements);
        if (Array.isArray(parsed.adminHackathons)) setAdminHackathons(parsed.adminHackathons);
        if (Array.isArray(parsed.adminWebinars)) setAdminWebinars(parsed.adminWebinars);
        if (Array.isArray(parsed.adminEvents)) setAdminEvents(parsed.adminEvents);
        if (Array.isArray(parsed.adminRegistrations)) setAdminRegistrations(parsed.adminRegistrations);
        if (Array.isArray(parsed.auditLog)) setAuditLog(parsed.auditLog);
      })
      .catch(() => {})
      .finally(() => setAdminHydrated(true));
  }, []);

  // Persist Admin Portal updates automatically after hydration
  useEffect(() => {
    if (!adminHydrated) return;
    AsyncStorage.setItem(
      'niuconnect.adminPortal.v1',
      JSON.stringify({
        users,
        postQueue,
        bookQueue,
        verifications,
        adminCommunities,
        announcements,
        adminHackathons,
        adminWebinars,
        adminEvents,
        adminRegistrations,
        auditLog,
      })
    ).catch(() => {});
  }, [
    adminHydrated,
    users,
    postQueue,
    bookQueue,
    verifications,
    adminCommunities,
    announcements,
    adminHackathons,
    adminWebinars,
    adminEvents,
    adminRegistrations,
    auditLog,
  ]);

  const filteredUsers = users.filter((u) => {
    const matchesRole = userRoleTab === 'All' || u.role === userRoleTab;
    const q = userSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.erp.toLowerCase().includes(q) ||
      u.branch.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const toggleUserStatus = (id: string) => {
    const target = users.find((u) => u.id === id);
    const nextStatus = target?.status === 'Active' ? 'Suspended' : 'Active';
    setUsers(
      users.map((u) => (u.id === id ? { ...u, status: nextStatus } : u))
    );
    if (target) {
      appendAudit(`Set User ${nextStatus}`, `${target.name} (${target.erp})`);
      useUIStore
        .getState()
        .showToast(`${target.name} marked ${nextStatus}`, nextStatus === 'Active' ? 'success' : 'info');
    }
  };

  const cycleUserRole = (id: string) => {
    const order = ['Student', 'Organizer', 'Admin'];
    const target = users.find((u) => u.id === id);
    const nextRole = target ? order[(order.indexOf(target.role) + 1) % order.length] : 'Student';
    setUsers(
      users.map((u) => (u.id === id ? { ...u, role: nextRole } : u))
    );
    if (target) {
      appendAudit(`Updated Role → ${nextRole}`, `${target.name} (${target.erp})`);
      useUIStore.getState().showToast(`${target.name} role → ${nextRole}`, 'info');
    }
  };

  const handleModeratePost = (id: string, nextState: 'approved' | 'rejected') => {
    const target = postQueue.find((p) => p.id === id);
    setPostQueue(postQueue.map((p) => (p.id === id ? { ...p, state: nextState } : p)));
    if (target) {
      appendAudit(
        nextState === 'approved' ? 'Approved Post' : 'Rejected Post',
        `${target.author}: ${target.title}`
      );
      useUIStore
        .getState()
        .showToast(
          nextState === 'approved' ? 'Post approved' : 'Post rejected',
          nextState === 'approved' ? 'success' : 'info'
        );
    }
  };

  const handleModerateBook = (id: string, nextState: 'approved' | 'rejected') => {
    const target = bookQueue.find((b) => b.id === id);
    setBookQueue(bookQueue.map((b) => (b.id === id ? { ...b, state: nextState } : b)));
    if (target) {
      appendAudit(
        nextState === 'approved' ? 'Approved Book Listing' : 'Rejected Book Listing',
        `${target.title} · ${target.seller}`
      );
      useUIStore
        .getState()
        .showToast(
          nextState === 'approved' ? 'Listing approved' : 'Listing rejected',
          nextState === 'approved' ? 'success' : 'info'
        );
    }
  };

  const handlePinDigit = (digit: string) => {
    const status = adminPinLimiter.check('admin-gate');
    if (!status.allowed) {
      setPinError(`Locked · Retry in ${status.retryAfterSeconds}s`);
      setShakeCount((c) => c + 1);
      return;
    }

    if (pinEntry.length >= 4) return;
    const nextPin = `${pinEntry}${digit}`;
    setPinEntry(nextPin);
    setPinError(null);

    if (nextPin.length === 4) {
      if (isDevRuntime() && nextPin === ADMIN_STEP_UP_PIN) {
        adminPinLimiter.reset('admin-gate');
        setIsGateUnlocked(true);
        setPinEntry('');
        appendAudit('Unlocked Admin Step-Up Gate', `Role: ${role.toUpperCase()}`);
        useUIStore.getState().showToast('Admin clearance verified', 'success');
      } else {
        const after = adminPinLimiter.recordFailure('admin-gate');
        setPinEntry('');
        setShakeCount((c) => c + 1);
        setPinError(
          after.allowed
            ? `Invalid passcode · ${after.remainingAttempts} tries left`
            : `Gate locked for ${after.retryAfterSeconds}s`
        );
      }
    }
  };

  if (!isOrganizerOrAdmin || !isGateUnlocked) {
    return (
      <ScreenContainer safeTop padded style={styles.container}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 24 }}>
          <Reveal distance={12} scaleIn style={{ width: '100%', maxWidth: 380 }}>
            <ShakeView trigger={shakeCount}>
              <View
                style={[
                  styles.panelCard,
                  {
                    position: 'relative',
                    overflow: 'hidden',
                    alignItems: 'center',
                    paddingVertical: 26,
                    paddingHorizontal: 22,
                    gap: 12,
                  },
                ]}
              >
                <ArchitecturalGridBackdrop opacity={0.045} />
                <NiuCrestMark size={34} />

                {!isOrganizerOrAdmin ? (
                  <>
                    <AppBadge label={`ROLE · ${role.toUpperCase()}`} variant="maroon" size="sm" />
                    <AppText variant="h2" serif color="primary" align="center">
                      Restricted Portal
                    </AppText>
                    <AppText variant="caption" color="secondary" align="center">
                      Admin or Organizer RBAC clearance is required to access NIU governance tools.
                    </AppText>

                    {isDevRuntime() && (
                      <View style={{ alignItems: 'center', gap: 6, marginTop: 4 }}>
                        <AppText variant="caption" color="muted">
                          DEV RBAC PREVIEW
                        </AppText>
                        <View style={{ flexDirection: 'row', gap: 6 }}>
                          {(['student', 'organizer', 'admin'] as const).map((r) => (
                            <AnimatedChip
                              key={r}
                              label={r.charAt(0).toUpperCase() + r.slice(1)}
                              selected={role === r}
                              compact
                              onPress={() => switchDevRole(r)}
                            />
                          ))}
                        </View>
                      </View>
                    )}

                    <AppButton
                      title="Return to Dashboard"
                      variant="primary"
                      size="sm"
                      fullWidth
                      onPress={() => router.replace('/(tabs)')}
                      style={{ marginTop: 6 }}
                    />
                  </>
                ) : (
                  <>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Lock size={13} color={theme.colors.maroon} />
                      <AppText
                        variant="captionMedium"
                        style={{ color: theme.colors.maroon, letterSpacing: 1 }}
                      >
                        STEP-UP VERIFICATION
                      </AppText>
                    </View>
                    <AppText variant="h2" serif color="primary" align="center">
                      Admin Passcode
                    </AppText>
                    <AppText variant="caption" color="secondary" align="center">
                      Enter 4-digit institutional clearance PIN
                      {isDevRuntime() ? ' (Dev · 2427)' : ''}
                    </AppText>

                    {/* 4 Tactile PIN Dots */}
                    <View style={{ flexDirection: 'row', gap: 14, marginVertical: 6 }}>
                      {[0, 1, 2, 3].map((slot) => {
                        const filled = pinEntry.length > slot;
                        return (
                          <View
                            key={slot}
                            style={{
                              width: 13,
                              height: 13,
                              borderRadius: 6.5,
                              backgroundColor: filled
                                ? theme.colors.maroon
                                : theme.colors.surface,
                              borderWidth: 1,
                              borderColor: filled
                                ? theme.colors.maroon
                                : theme.colors.borderStrong,
                            }}
                          />
                        );
                      })}
                    </View>

                    {pinError ? (
                      <AppText variant="captionMedium" style={{ color: theme.colors.error }}>
                        {pinError}
                      </AppText>
                    ) : null}

                    {/* Minimal 3x4 Keypad */}
                    <View
                      style={{
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                        width: 228,
                        gap: 10,
                        marginTop: 4,
                      }}
                    >
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map(
                        (key) => (
                          <ScalePressable
                            key={key}
                            pressedScale={0.91}
                            onPress={() => {
                              if (key === 'C') {
                                setPinEntry('');
                                setPinError(null);
                              } else if (key === '⌫') {
                                setPinEntry((prev) => prev.slice(0, -1));
                              } else {
                                handlePinDigit(key);
                              }
                            }}
                            contentStyle={{
                              width: 66,
                              height: 46,
                              borderRadius: theme.radius.md,
                              backgroundColor: theme.colors.surface,
                              borderWidth: StyleSheet.hairlineWidth,
                              borderColor: theme.colors.border,
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            {key === '⌫' ? (
                              <Delete size={16} color={theme.colors.textSecondary} />
                            ) : (
                              <AppText
                                variant="bodyMedium"
                                color={key === 'C' ? 'secondary' : 'primary'}
                              >
                                {key}
                              </AppText>
                            )}
                          </ScalePressable>
                        )
                      )}
                    </View>

                    <Pressable
                      onPress={() => router.back()}
                      style={{ marginTop: 8, paddingVertical: 4 }}
                    >
                      <AppText variant="captionMedium" color="secondary">
                        Cancel
                      </AppText>
                    </Pressable>
                  </>
                )}
              </View>
            </ShakeView>
          </Reveal>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer safeTop padded={false} style={styles.container}>
      {/* Top Admin Header */}
      <View style={styles.topHeader}>
        <View style={styles.brandRow}>
          <Pressable onPress={() => router.push('/(tabs)')} style={{ padding: 4 }}>
            <ArrowLeft size={19} color={theme.colors.textPrimary} />
          </Pressable>
          <NiuCrestMark size={26} />
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <AppText variant="h3" serif style={{ color: theme.colors.maroon }}>
                NIU Connect
              </AppText>
              <KineticPulseDot size={6} color={theme.colors.success} />
            </View>
            <AppText variant="caption" color="secondary">
              Admin Portal · Noida International University
            </AppText>
          </View>
        </View>

        <View style={styles.topHeaderActions}>
          <Pressable
            onPress={() => {
              setIsGateUnlocked(false);
              useUIStore.getState().showToast('Admin portal locked', 'info');
            }}
            style={[styles.switchBtn, { flexDirection: 'row', alignItems: 'center', gap: 5 }]}
          >
            <Lock size={12} color={theme.colors.maroon} />
            <AppText variant="captionMedium" color="primary">
              Lock
            </AppText>
          </Pressable>
          <Pressable
            onPress={() => router.push('/landing')}
            style={styles.switchBtn}
          >
            <AppText variant="captionMedium" color="primary">
              Public Site
            </AppText>
          </Pressable>
          <Pressable
            onPress={() => router.push('/(tabs)')}
            style={[styles.switchBtn, { backgroundColor: theme.colors.maroon }]}
          >
            <AppText variant="captionMedium" style={{ color: '#FFFFFF' }}>
              Student App →
            </AppText>
          </Pressable>
        </View>
      </View>

      {/* Mobile horizontal nav when not desktop */}
      {!isDesktop && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.mobileNavStrip}
        >
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const isSelected = section === item.id;
            return (
              <AnimatedChip
                key={item.id}
                label={item.label}
                selected={isSelected}
                compact
                leadingIcon={
                  <Icon
                    size={12}
                    color={isSelected ? '#FFFFFF' : theme.colors.textSecondary}
                  />
                }
                onPress={() => setSection(item.id)}
              />
            );
          })}
        </ScrollView>
      )}

      <View style={styles.bodyWrapper}>
        {/* Left Sidebar on Desktop */}
        {isDesktop && (
          <View style={styles.sidebar}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sidebarContent}>
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                const isSelected = section === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setSection(item.id)}
                    style={[styles.sidebarItem, isSelected && styles.sidebarItemActive]}
                  >
                    <Icon
                      size={16}
                      color={isSelected ? '#FFFFFF' : theme.colors.textSecondary}
                    />
                    <AppText
                      variant="bodySmallMedium"
                      style={isSelected ? styles.sidebarTextActive : styles.sidebarText}
                    >
                      {item.label}
                    </AppText>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Main Admin Content Area */}
        <ScrollView
          style={styles.mainArea}
          contentContainerStyle={styles.mainScrollContent}
          showsVerticalScrollIndicator={false}
        >
          <PageTransitionView transitionKey={section}>
          {/* ================= 1. ADMIN DASHBOARD ================= */}
          {section === 'dashboard' && (
            <View>
              <View style={styles.pageTitleRow}>
                <View>
                  <AppText variant="h1" serif color="primary">
                    Admin Dashboard
                  </AppText>
                  <AppText variant="caption" color="secondary">
                    Live campus activity & engagement · Last 30 Days
                  </AppText>
                </View>
              </View>

              {/* 4 KPI Cards with Animated Count-Up */}
              <View style={styles.kpiRow}>
                {[
                  { label: 'Total Students', value: 4862, delta: '+ 12.4%' },
                  { label: 'Active Communities', value: 128, delta: '+ 6.1%' },
                  { label: 'Events & Sessions', value: 36, delta: '+ 20.0%' },
                  { label: 'Hackathons', value: 12, delta: '+ 33.3%' },
                ].map((kpi, idx) => (
                  <Reveal key={kpi.label} index={idx} delay={40 + idx * 50} style={styles.kpiCard}>
                    <AnimatedCounter
                      value={kpi.value}
                      variant="h1"
                      delay={80 + idx * 60}
                      style={{ color: theme.colors.maroon }}
                    />
                    <AppText variant="captionMedium" color="secondary" style={{ marginTop: 2 }}>
                      {kpi.label}
                    </AppText>
                    <AppText variant="captionMedium" style={styles.deltaGreen}>
                      {kpi.delta}
                    </AppText>
                  </Reveal>
                ))}
              </View>

              {/* Platform Activity & Engagement Cards */}
              <View style={styles.chartsRow}>
                <Reveal delay={140} distance={10} style={[styles.panelCard, { flex: 1.5 }]}>
                  <View style={styles.cardTopRow}>
                    <AppText variant="h3" serif color="primary">
                      Platform Activity
                    </AppText>
                    <View style={[styles.activeUsersPill, { flexDirection: 'row', alignItems: 'center', gap: 6 }]}>
                      <KineticPulseDot size={5} color={theme.colors.maroon} />
                      <AppText variant="bodySmallMedium" style={{ color: theme.colors.maroon }}>
                        3,842 Active Users
                      </AppText>
                    </View>
                  </View>
                  <View style={styles.barChartArea}>
                    {[
                      { date: 'Oct 24', pct: 38 },
                      { date: 'Oct 28', pct: 52 },
                      { date: 'Nov 1', pct: 48 },
                      { date: 'Nov 5', pct: 64 },
                      { date: 'Nov 9', pct: 58 },
                      { date: 'Nov 13', pct: 82 },
                      { date: 'Nov 17', pct: 95 },
                    ].map((pt, idx) => (
                      <View key={pt.date} style={styles.barCol}>
                        <AnimatedBarColumn
                          percent={pt.pct}
                          index={idx}
                          fillColor={idx === 6 ? theme.colors.maroon : theme.colors.burgundy}
                        />
                        <AppText variant="caption" color="muted" style={{ fontSize: 10 }}>
                          {pt.date}
                        </AppText>
                      </View>
                    ))}
                  </View>
                </Reveal>

                <Reveal delay={200} distance={10} style={[styles.panelCard, { flex: 1 }]}>
                  <AppText variant="h3" serif color="primary">
                    Engagement
                  </AppText>
                  <View style={{ alignItems: 'center', marginVertical: 14 }}>
                    <AnimatedDonutGauge
                      percent={86}
                      size={126}
                      strokeWidth={10}
                      label="86%"
                      sublabel="Active"
                    />
                  </View>
                  <View style={{ gap: 6 }}>
                    {[
                      { label: 'Posts', val: '42%', color: theme.colors.maroon },
                      { label: 'Events', val: '24%', color: '#861E35' },
                      { label: 'Communities', val: '18%', color: '#9F3048' },
                      { label: 'Others', val: '16%', color: '#C8C9CE' },
                    ].map((row) => (
                      <View key={row.label} style={styles.legendRow}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <View style={[styles.legendDot, { backgroundColor: row.color }]} />
                          <AppText variant="caption" color="secondary">
                            {row.label}
                          </AppText>
                        </View>
                        <AppText variant="captionMedium" color="primary">
                          {row.val}
                        </AppText>
                      </View>
                    ))}
                  </View>
                </Reveal>
              </View>
            </View>
          )}

          {/* ================= 2. USER MANAGEMENT ================= */}
          {section === 'users' && (
            <View>
              <AppText variant="h1" serif color="primary">
                User Management
              </AppText>
              <AppText variant="caption" color="secondary" style={{ marginBottom: 14 }}>
                Manage all student and organizer accounts
              </AppText>

              <View style={styles.filterPillsRow}>
                {(
                  [
                    { id: 'All', label: 'All Users (4,862)' },
                    { id: 'Student', label: 'Students (4,712)' },
                    { id: 'Organizer', label: 'Organizers (118)' },
                    { id: 'Admin', label: 'Admins (32)' },
                  ] as const
                ).map((t) => (
                  <Pressable
                    key={t.id}
                    onPress={() => setUserRoleTab(t.id)}
                    style={[styles.pillTab, userRoleTab === t.id && styles.pillTabActive]}
                  >
                    <AppText
                      variant="captionMedium"
                      style={userRoleTab === t.id ? { color: '#FFFFFF' } : { color: theme.colors.textPrimary }}
                    >
                      {t.label}
                    </AppText>
                  </Pressable>
                ))}
              </View>

              <View style={styles.searchBox}>
                <Search size={15} color={theme.colors.textMuted} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search by name, ERP ID, or branch..."
                  placeholderTextColor={theme.colors.textMuted}
                  value={userSearch}
                  onChangeText={setUserSearch}
                />
              </View>

              <View style={styles.panelCard}>
                {filteredUsers.map((u, idx) => (
                  <View key={u.id} style={styles.tableRow}>
                    <AppText variant="caption" color="muted" style={{ width: 22 }}>
                      {idx + 1}
                    </AppText>
                    <AppAvatar name={u.name} size="sm" style={{ backgroundColor: theme.colors.maroon }} />
                    <View style={{ flex: 1.2 }}>
                      <AppText variant="bodySmallMedium" color="primary">
                        {u.name}
                      </AppText>
                      <AppText variant="caption" color="secondary">
                        {u.erp}
                      </AppText>
                    </View>
                    <AppText variant="captionMedium" color="primary" style={{ flex: 0.9 }}>
                      {u.branch} · {u.year}
                    </AppText>
                    <Pressable
                      onPress={() => cycleUserRole(u.id)}
                      style={{ width: 78 }}
                      accessibilityRole="button"
                      accessibilityLabel={`Change role for ${u.name}`}
                    >
                      <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                        {u.role} ↻
                      </AppText>
                    </Pressable>
                    <Pressable
                      onPress={() => toggleUserStatus(u.id)}
                      style={[
                        styles.statusBadge,
                        u.status === 'Active' ? styles.statusActive : styles.statusSuspended,
                      ]}
                    >
                      <AppText
                        variant="captionMedium"
                        style={
                          u.status === 'Active'
                            ? { color: theme.colors.success }
                            : { color: theme.colors.error }
                        }
                      >
                        {u.status}
                      </AppText>
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ================= 3. STUDENT VERIFICATION ================= */}
          {section === 'verification' && (
            <View>
              <View style={styles.cardTopRow}>
                <View style={{ flex: 1 }}>
                  <AppText variant="h1" serif color="primary">
                    Student ERP & ID Verification
                  </AppText>
                  <AppText variant="caption" color="secondary" style={{ marginBottom: 14 }}>
                    Review pending institutional ID uploads and ERP records
                  </AppText>
                </View>
                {verifications.some((v) => v.state === 'pending') && (
                  <AppButton
                    title="Verify All Pending"
                    variant="outline"
                    size="sm"
                    onPress={() => {
                      const pendingCount = verifications.filter((v) => v.state === 'pending').length;
                      setVerifications(verifications.map((item) => ({ ...item, state: 'verified' })));
                      appendAudit('Bulk Verified ERP Records', `${pendingCount} pending NIU students`);
                      showAlert('Bulk Verification Complete', `Verified ${pendingCount} pending NIU student records.`);
                    }}
                  />
                )}
              </View>
              <View style={styles.panelCard}>
                {verifications.map((v) => (
                  <View key={v.erp} style={styles.tableRow}>
                    <AppAvatar name={v.name} size="sm" style={{ backgroundColor: theme.colors.maroon }} />
                    <View style={{ flex: 1 }}>
                      <AppText variant="bodySmallMedium" color="primary">
                        {v.name} ({v.erp})
                      </AppText>
                      <AppText variant="caption" color="secondary">
                        {v.branch} · Institutional ID Card Attached
                      </AppText>
                    </View>
                    {v.state === 'verified' ? (
                      <AppBadge label="VERIFIED ✓" variant="olive" size="sm" />
                    ) : (
                      <AppButton
                        title="Verify ERP"
                        variant="primary"
                        size="sm"
                        onPress={() => {
                          setVerifications(
                            verifications.map((item) =>
                              item.erp === v.erp ? { ...item, state: 'verified' } : item
                            )
                          );
                          appendAudit('Approved Student Verification', `${v.name} (${v.erp})`);
                          showAlert('Student Verified', `${v.name} (${v.erp}) has been granted a Verified NIU badge.`);
                        }}
                      />
                    )}
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ================= 4. POST MODERATION ================= */}
          {section === 'moderation' && (
            <View>
              <AppText variant="h1" serif color="primary">
                Post Moderation
              </AppText>
              <AppText variant="caption" color="secondary" style={{ marginBottom: 14 }}>
                Review and manage reported or pending posts
              </AppText>

              <View style={styles.filterPillsRow}>
                {(['pending', 'approved', 'rejected'] as const).map((tab) => {
                  const count = postQueue.filter((p) => p.state === tab).length;
                  return (
                    <Pressable
                      key={tab}
                      onPress={() => setPostModTab(tab)}
                      style={[styles.pillTab, postModTab === tab && styles.pillTabActive]}
                    >
                      <AppText
                        variant="captionMedium"
                        style={
                          postModTab === tab
                            ? { color: '#FFFFFF' }
                            : { color: theme.colors.textPrimary }
                        }
                      >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)} ({count})
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>

              <View style={{ gap: 12 }}>
                {postQueue.filter((p) => p.state === postModTab).map((p) => (
                  <View key={p.id} style={styles.panelCard}>
                    <View style={styles.tableRow}>
                      <AppAvatar name={p.author} size="sm" style={{ backgroundColor: theme.colors.maroon }} />
                      <View style={{ flex: 1 }}>
                        <AppText variant="caption" color="secondary">
                          {p.author} • {p.time}
                        </AppText>
                        <AppText variant="bodySmallMedium" color="primary" style={{ marginTop: 2 }}>
                          {p.title}
                        </AppText>
                        <AppText variant="caption" color="secondary" style={{ marginTop: 2 }}>
                          {p.body}
                        </AppText>
                      </View>
                      {p.state === 'pending' ? (
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                          <Pressable
                            onPress={() => handleModeratePost(p.id, 'approved')}
                            style={styles.approveBtn}
                          >
                            <Check size={13} color={theme.colors.success} />
                            <AppText variant="captionMedium" style={{ color: theme.colors.success }}>
                              Approve
                            </AppText>
                          </Pressable>
                          <Pressable
                            onPress={() => handleModeratePost(p.id, 'rejected')}
                            style={styles.rejectBtn}
                          >
                            <X size={13} color={theme.colors.error} />
                            <AppText variant="captionMedium" style={{ color: theme.colors.error }}>
                              Reject
                            </AppText>
                          </Pressable>
                        </View>
                      ) : (
                        <AppBadge
                          label={p.state.toUpperCase()}
                          variant={p.state === 'approved' ? 'olive' : 'maroon'}
                          size="sm"
                        />
                      )}
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ================= 5. COMMUNITY MANAGEMENT ================= */}
          {section === 'communities' && (
            <View>
              <View style={styles.cardTopRow}>
                <View>
                  <AppText variant="h1" serif color="primary">
                    Community Management
                  </AppText>
                  <AppText variant="caption" color="secondary">
                    Create, manage and monitor student communities
                  </AppText>
                </View>
                <AppButton
                  title="+ Create Community"
                  variant="primary"
                  size="sm"
                  onPress={() => router.push('/campus/communities')}
                />
              </View>

              <View style={[styles.panelCard, { marginTop: 14 }]}>
                {adminCommunities.map((c) => (
                  <View key={c.name} style={styles.tableRow}>
                    <AppAvatar name={c.name} size="sm" style={{ backgroundColor: theme.colors.maroon }} />
                    <AppText variant="bodySmallMedium" color="primary" style={{ flex: 1.4 }}>
                      {c.name}
                    </AppText>
                    <AppText variant="caption" color="secondary" style={{ flex: 0.8 }}>
                      {c.members} members
                    </AppText>
                    <AppText variant="caption" color="secondary" style={{ flex: 0.8 }}>
                      {c.posts} posts
                    </AppText>
                    <Pressable
                      onPress={() =>
                        setAdminCommunities(
                          adminCommunities.map((item) =>
                            item.name === c.name
                              ? { ...item, status: item.status === 'Active' ? 'Inactive' : 'Active' }
                              : item
                          )
                        )
                      }
                      style={[
                        styles.statusBadge,
                        c.status === 'Active' ? styles.statusActive : styles.statusSuspended,
                      ]}
                    >
                      <AppText
                        variant="captionMedium"
                        style={
                          c.status === 'Active'
                            ? { color: theme.colors.success }
                            : { color: theme.colors.error }
                        }
                      >
                        {c.status}
                      </AppText>
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ================= 6. HACKATHON MANAGEMENT ================= */}
          {section === 'hackathons' && (
            <View>
              <View style={styles.cardTopRow}>
                <View>
                  <AppText variant="h1" serif color="primary">
                    Hackathon Management
                  </AppText>
                  <AppText variant="caption" color="secondary">
                    Create, manage and track hackathon events
                  </AppText>
                </View>
                <AppButton
                  title={showHackForm ? 'Cancel' : '+ Create Hackathon'}
                  variant={showHackForm ? 'outline' : 'primary'}
                  size="sm"
                  onPress={() => setShowHackForm(!showHackForm)}
                />
              </View>

              {showHackForm && (
                <View style={[styles.panelCard, { marginTop: 14, gap: 10 }]}>
                  <TextInput
                    style={[styles.searchBox, { marginBottom: 0, paddingHorizontal: 12 }]}
                    placeholder="Hackathon title (e.g. NIU FinTech Sprint '26)"
                    placeholderTextColor={theme.colors.textMuted}
                    value={newHackTitle}
                    onChangeText={setNewHackTitle}
                  />
                  <TextInput
                    style={[styles.searchBox, { marginBottom: 0, paddingHorizontal: 12 }]}
                    placeholder="Date & Format (e.g. 12 - 13 Feb 2026 • 24 Hr)"
                    placeholderTextColor={theme.colors.textMuted}
                    value={newHackDate}
                    onChangeText={setNewHackDate}
                  />
                  <AppButton
                    title="Publish Hackathon"
                    variant="primary"
                    size="sm"
                    onPress={() => {
                      if (!newHackTitle.trim()) {
                        showAlert('Title Required', 'Please enter a hackathon title.');
                        return;
                      }
                      setAdminHackathons([
                        {
                          title: newHackTitle.trim(),
                          meta: newHackDate.trim() || 'Upcoming • NIU Campus',
                          reg: 'Registrations: 0 / 300',
                          status: 'Open',
                        },
                        ...adminHackathons,
                      ]);
                      setNewHackTitle('');
                      setNewHackDate('');
                      setShowHackForm(false);
                    }}
                  />
                </View>
              )}

              <View style={{ gap: 12, marginTop: 14 }}>
                {adminHackathons.map((h) => (
                  <View key={h.title} style={styles.panelCard}>
                    <View style={styles.tableRow}>
                      <View style={{ flex: 1 }}>
                        <AppText variant="h3" serif color="primary">
                          {h.title}
                        </AppText>
                        <AppText variant="caption" color="secondary">
                          {h.meta} · {h.reg}
                        </AppText>
                      </View>
                      <AppBadge label={h.status} variant="olive" size="sm" />
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ================= 7. WEBINAR MANAGEMENT ================= */}
          {section === 'webinars' && (
            <View>
              <View style={styles.cardTopRow}>
                <View>
                  <AppText variant="h1" serif color="primary">
                    Webinar Management
                  </AppText>
                  <AppText variant="caption" color="secondary">
                    Schedule and manage webinars
                  </AppText>
                </View>
                <AppButton
                  title={showWebinarForm ? 'Cancel' : '+ Schedule Webinar'}
                  variant={showWebinarForm ? 'outline' : 'primary'}
                  size="sm"
                  onPress={() => setShowWebinarForm(!showWebinarForm)}
                />
              </View>

              {showWebinarForm && (
                <View style={[styles.panelCard, { marginTop: 14, gap: 10 }]}>
                  <TextInput
                    style={[styles.searchBox, { marginBottom: 0, paddingHorizontal: 12 }]}
                    placeholder="Webinar topic (e.g. Building Agentic Systems)"
                    placeholderTextColor={theme.colors.textMuted}
                    value={newWebinarTitle}
                    onChangeText={setNewWebinarTitle}
                  />
                  <TextInput
                    style={[styles.searchBox, { marginBottom: 0, paddingHorizontal: 12 }]}
                    placeholder="Speaker & Time (e.g. 28 Dec, 4:00 PM • Alumni Eng)"
                    placeholderTextColor={theme.colors.textMuted}
                    value={newWebinarSpeaker}
                    onChangeText={setNewWebinarSpeaker}
                  />
                  <AppButton
                    title="Schedule Webinar"
                    variant="primary"
                    size="sm"
                    onPress={() => {
                      if (!newWebinarTitle.trim()) {
                        showAlert('Topic Required', 'Please enter a webinar topic.');
                        return;
                      }
                      setAdminWebinars([
                        {
                          title: newWebinarTitle.trim(),
                          meta: newWebinarSpeaker.trim() || 'Scheduled • NIU Virtual Auditorium',
                          status: 'Scheduled',
                        },
                        ...adminWebinars,
                      ]);
                      setNewWebinarTitle('');
                      setNewWebinarSpeaker('');
                      setShowWebinarForm(false);
                    }}
                  />
                </View>
              )}

              <View style={{ gap: 12, marginTop: 14 }}>
                {adminWebinars.map((w) => (
                  <View key={w.title} style={styles.panelCard}>
                    <View style={styles.tableRow}>
                      <View style={{ flex: 1 }}>
                        <AppText variant="h3" serif color="primary">
                          {w.title}
                        </AppText>
                        <AppText variant="caption" color="secondary">
                          {w.meta}
                        </AppText>
                      </View>
                      <AppBadge label={w.status} variant="maroon" size="sm" />
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ================= 8. EVENTS & SESSIONS MANAGEMENT ================= */}
          {section === 'events' && (
            <View>
              <View style={styles.cardTopRow}>
                <View>
                  <AppText variant="h1" serif color="primary">
                    Events & Sessions
                  </AppText>
                  <AppText variant="caption" color="secondary">
                    Manage college events, workshops and sessions
                  </AppText>
                </View>
                <AppButton
                  title={showEventForm ? 'Cancel' : '+ Create Event'}
                  variant={showEventForm ? 'outline' : 'primary'}
                  size="sm"
                  onPress={() => setShowEventForm(!showEventForm)}
                />
              </View>

              {showEventForm && (
                <View style={[styles.panelCard, { marginTop: 14, gap: 10 }]}>
                  <TextInput
                    style={[styles.searchBox, { marginBottom: 0, paddingHorizontal: 12 }]}
                    placeholder="Event title (e.g. NIU Annual Cultural Fest)"
                    placeholderTextColor={theme.colors.textMuted}
                    value={newEventTitle}
                    onChangeText={setNewEventTitle}
                  />
                  <TextInput
                    style={[styles.searchBox, { marginBottom: 0, paddingHorizontal: 12 }]}
                    placeholder="Date, Time & Venue (e.g. 15 Jan 2026, 3:00 PM • Main Lawn)"
                    placeholderTextColor={theme.colors.textMuted}
                    value={newEventMeta}
                    onChangeText={setNewEventMeta}
                  />
                  <AppButton
                    title="Publish Event"
                    variant="primary"
                    size="sm"
                    onPress={() => {
                      if (!newEventTitle.trim()) {
                        showAlert('Title Required', 'Please enter an event title.');
                        return;
                      }
                      setAdminEvents([
                        {
                          title: newEventTitle.trim(),
                          meta: newEventMeta.trim() || 'Upcoming • NIU Campus • Registered: 0',
                          status: 'Open',
                        },
                        ...adminEvents,
                      ]);
                      setNewEventTitle('');
                      setNewEventMeta('');
                      setShowEventForm(false);
                    }}
                  />
                </View>
              )}

              <View style={{ gap: 12, marginTop: 14 }}>
                {adminEvents.map((e) => (
                  <View key={e.title} style={styles.panelCard}>
                    <View style={styles.tableRow}>
                      <View style={{ flex: 1 }}>
                        <AppText variant="h3" serif color="primary">
                          {e.title}
                        </AppText>
                        <AppText variant="caption" color="secondary">
                          {e.meta}
                        </AppText>
                      </View>
                      <AppBadge label={e.status} variant="olive" size="sm" />
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ================= 9. BOOK EXCHANGE MODERATION ================= */}
          {section === 'books' && (
            <View>
              <AppText variant="h1" serif color="primary">
                Book Exchange Moderation
              </AppText>
              <AppText variant="caption" color="secondary" style={{ marginBottom: 14 }}>
                Review, approve and manage student book listings
              </AppText>

              <SlidingSegmentedControl
                options={(['pending', 'approved', 'rejected'] as const).map((tab) => ({
                  id: tab,
                  label: `${tab.charAt(0).toUpperCase() + tab.slice(1)} (${
                    bookQueue.filter((b) => b.state === tab).length
                  })`,
                }))}
                selectedId={bookModTab}
                onSelect={setBookModTab}
                style={{ marginBottom: 14 }}
              />

              <View style={{ gap: 12 }}>
                {bookQueue.filter((b) => b.state === bookModTab).map((b) => (
                  <View key={b.id} style={styles.panelCard}>
                    <View style={styles.tableRow}>
                      <View style={{ flex: 1 }}>
                        <AppText variant="bodySmallMedium" color="primary">
                          {b.title}
                        </AppText>
                        <AppText variant="caption" color="secondary">
                          {b.seller}
                        </AppText>
                      </View>
                      {b.state === 'pending' ? (
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                          <Pressable
                            onPress={() => handleModerateBook(b.id, 'approved')}
                            style={styles.approveBtn}
                          >
                            <AppText variant="captionMedium" style={{ color: theme.colors.success }}>
                              Approve
                            </AppText>
                          </Pressable>
                          <Pressable
                            onPress={() => handleModerateBook(b.id, 'rejected')}
                            style={styles.rejectBtn}
                          >
                            <AppText variant="captionMedium" style={{ color: theme.colors.error }}>
                              Reject
                            </AppText>
                          </Pressable>
                        </View>
                      ) : (
                        <AppBadge
                          label={b.state.toUpperCase()}
                          variant={b.state === 'approved' ? 'olive' : 'maroon'}
                          size="sm"
                        />
                      )}
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ================= 10. REGISTRATIONS ================= */}
          {section === 'registrations' && (
            <View>
              <View style={styles.cardTopRow}>
                <View>
                  <AppText variant="h1" serif color="primary">
                    Registrations
                  </AppText>
                  <AppText variant="caption" color="secondary">
                    View and manage event and hackathon registrations
                  </AppText>
                </View>
                <AppButton
                  title="Export CSV"
                  variant="outline"
                  size="sm"
                  onPress={() =>
                    exportCsvFile(
                      'niu-connect-registrations.csv',
                      ['Event / Hackathon', 'Registered', 'Capacity', 'Status'],
                      adminRegistrations.map((r) => [r.name, r.reg, r.cap, r.status])
                    )
                  }
                />
              </View>

              <View style={[styles.panelCard, { marginTop: 14 }]}>
                {adminRegistrations.map((r, idx) => {
                  const pct = parseCapacityRatio(`${r.reg} / ${r.cap}`).percent;
                  return (
                    <View key={r.name} style={[styles.tableRow, { flexWrap: 'wrap', rowGap: 6 }]}>
                      <View style={{ flex: 1.5, minWidth: 180, paddingRight: 10 }}>
                        <AppText variant="bodySmallMedium" color="primary">
                          {r.name}
                        </AppText>
                        <View style={{ marginTop: 5, maxWidth: 220 }}>
                          <AnimatedProgressBar percent={pct} height={4} delay={60 + idx * 50} />
                        </View>
                      </View>
                      <AppText variant="captionMedium" color="primary" style={{ flex: 0.8 }}>
                        {r.reg} / {r.cap} ({pct}%)
                      </AppText>
                      <Pressable
                        onPress={() =>
                          setAdminRegistrations(
                            adminRegistrations.map((item) =>
                              item.name === r.name
                                ? { ...item, status: item.status === 'Open' ? 'Closed' : 'Open' }
                                : item
                            )
                          )
                        }
                        style={[
                          styles.statusBadge,
                          r.status === 'Open' ? styles.statusActive : styles.statusSuspended,
                        ]}
                      >
                        <AppText
                          variant="captionMedium"
                          style={
                            r.status === 'Open'
                              ? { color: theme.colors.success }
                              : { color: theme.colors.error }
                          }
                        >
                          {r.status}
                        </AppText>
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* ================= 11. ANNOUNCEMENTS ================= */}
          {section === 'announcements' && (
            <View>
              <View style={styles.cardTopRow}>
                <View>
                  <AppText variant="h1" serif color="primary">
                    Announcements
                  </AppText>
                  <AppText variant="caption" color="secondary">
                    Create and publish important campus updates
                  </AppText>
                </View>
                <AppButton
                  title={showAnnouncementForm ? 'Cancel' : '+ New Announcement'}
                  variant={showAnnouncementForm ? 'outline' : 'primary'}
                  size="sm"
                  onPress={() => setShowAnnouncementForm(!showAnnouncementForm)}
                />
              </View>

              {showAnnouncementForm && (
                <View style={[styles.panelCard, { marginTop: 14, gap: 10 }]}>
                  <TextInput
                    style={[styles.searchBox, { marginBottom: 0, paddingHorizontal: 12 }]}
                    placeholder="Announcement title (e.g. Semester Exam Datesheet)"
                    placeholderTextColor={theme.colors.textMuted}
                    value={newAnnTitle}
                    onChangeText={setNewAnnTitle}
                  />
                  <TextInput
                    style={[styles.searchBox, { height: 74, marginBottom: 0, paddingVertical: 8, textAlignVertical: 'top' }]}
                    placeholder="Write official broadcast message for all NIU students..."
                    placeholderTextColor={theme.colors.textMuted}
                    multiline
                    value={newAnnBody}
                    onChangeText={setNewAnnBody}
                  />
                  <AppButton
                    title="Publish Campus Broadcast"
                    variant="primary"
                    size="sm"
                    onPress={() => {
                      if (!newAnnTitle.trim()) {
                        showAlert('Title Required', 'Please enter an announcement headline.');
                        return;
                      }
                      setAnnouncements([
                        {
                          id: `an-${Date.now()}`,
                          title: newAnnTitle.trim(),
                          body: newAnnBody.trim() || 'Official update from NIU Administration.',
                          time: 'Published • Just now',
                        },
                        ...announcements,
                      ]);
                      setNewAnnTitle('');
                      setNewAnnBody('');
                      setShowAnnouncementForm(false);
                    }}
                  />
                </View>
              )}

              <View style={{ gap: 12, marginTop: 14 }}>
                {announcements.map((a) => (
                  <View key={a.id} style={styles.panelCard}>
                    <AppText variant="h3" serif color="primary">
                      {a.title}
                    </AppText>
                    <AppText variant="bodySmall" color="secondary" style={{ marginTop: 4 }}>
                      {a.body}
                    </AppText>
                    <AppText variant="caption" color="muted" style={{ marginTop: 4 }}>
                      {a.time}
                    </AppText>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ================= 12. ANALYTICS & REPORTS ================= */}
          {section === 'reports' && (
            <View>
              <View style={styles.cardTopRow}>
                <View>
                  <AppText variant="h1" serif color="primary">
                    Reports & Analytics
                  </AppText>
                  <AppText variant="caption" color="secondary">
                    Platform reports and insights (Last 6 Months)
                  </AppText>
                </View>
                <AppButton
                  title="Download Report"
                  variant="outline"
                  size="sm"
                  onPress={() =>
                    exportCsvFile(
                      'niu-connect-executive-report.csv',
                      ['Metric', 'Value', 'Trend'],
                      [
                        ['Total Students', String(users.length + 4857), '+12.4%'],
                        ['Active Communities', String(adminCommunities.length + 123), '+6.1%'],
                        ['Total Registrations', '6,428', '+24.8%'],
                        ['Pending Post Reviews', String(postQueue.filter((p) => p.state === 'pending').length), '-18.2%'],
                        ['Pending Book Reviews', String(bookQueue.filter((b) => b.state === 'pending').length), '-9.5%'],
                      ]
                    )
                  }
                />
              </View>

              <View style={[styles.kpiRow, { marginTop: 14 }]}>
                <View style={styles.kpiCard}>
                  <AppText variant="caption" color="secondary">
                    Total Registrations
                  </AppText>
                  <AppText variant="h1" serif style={{ color: theme.colors.maroon }}>
                    6,428
                  </AppText>
                  <AppText variant="captionMedium" style={styles.deltaGreen}>
                    ↑ +24.8%
                  </AppText>
                </View>
                <View style={styles.kpiCard}>
                  <AppText variant="caption" color="secondary">
                    Reported Content
                  </AppText>
                  <AppText variant="h1" serif style={{ color: theme.colors.maroon }}>
                    36
                  </AppText>
                  <AppText variant="captionMedium" style={styles.deltaGreen}>
                    ↓ -18.2%
                  </AppText>
                </View>
              </View>

              {/* Live Admin Moderation Audit Log */}
              <View style={[styles.panelCard, { marginTop: 14 }]}>
                <View style={[styles.cardTopRow, { marginBottom: 10 }]}>
                  <AppText variant="bodySmallMedium" color="primary">
                    Live Moderation & Audit Log ({auditLog.length})
                  </AppText>
                  {auditLog.length > 0 && (
                    <Pressable
                      onPress={() =>
                        showAlert(
                          'Clear Audit Log',
                          'Remove all local moderation log entries from this session?',
                          [
                            { text: 'Cancel', style: 'cancel' },
                            {
                              text: 'Clear Log',
                              style: 'destructive',
                              onPress: () => setAuditLog([]),
                            },
                          ]
                        )
                      }
                    >
                      <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                        Clear Log
                      </AppText>
                    </Pressable>
                  )}
                </View>
                {auditLog.length === 0 ? (
                  <AppText variant="caption" color="muted">
                    No moderation actions recorded yet.
                  </AppText>
                ) : (
                  auditLog.map((entry) => (
                    <View key={entry.id} style={styles.tableRow}>
                      <View style={{ flex: 1 }}>
                        <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                          {entry.action}
                        </AppText>
                        <AppText variant="caption" color="secondary">
                          {entry.target}
                        </AppText>
                      </View>
                      <AppText variant="caption" color="muted">
                        {entry.time}
                      </AppText>
                    </View>
                  ))
                )}
              </View>
            </View>
          )}

          {/* ================= 13. ROLES & PERMISSIONS & 14. ADMIN SETTINGS ================= */}
          {(section === 'roles' || section === 'settings') && (
            <View>
              <AppText variant="h1" serif color="primary">
                {section === 'roles' ? 'Roles & Permissions' : 'Admin Settings'}
              </AppText>
              <AppText variant="caption" color="secondary" style={{ marginBottom: 14 }}>
                Configure platform, roles and policies for Noida International University
              </AppText>

              <View style={{ gap: 12 }}>
                <View style={styles.panelCard}>
                  <View style={styles.tableRow}>
                    <View style={{ flex: 1 }}>
                      <AppText variant="bodySmallMedium" color="primary">
                        Mandatory NIU ERP ID Verification
                      </AppText>
                      <AppText variant="caption" color="secondary">
                        Require valid NIU-XX-XXXXX ERP format before allowing posts or book listings
                      </AppText>
                    </View>
                    <Switch
                      value={erpVerificationRequired}
                      onValueChange={setErpVerificationRequired}
                      trackColor={{ false: theme.colors.border, true: theme.colors.maroon }}
                      thumbColor="#FFFFFF"
                    />
                  </View>
                </View>

                <View style={styles.panelCard}>
                  <View style={styles.tableRow}>
                    <View style={{ flex: 1 }}>
                      <AppText variant="bodySmallMedium" color="primary">
                        Automated Prohibited Keyword Moderation
                      </AppText>
                      <AppText variant="caption" color="secondary">
                        Auto-hold posts or book listings matching restricted items
                      </AppText>
                    </View>
                    <Switch
                      value={autoModeration}
                      onValueChange={setAutoModeration}
                      trackColor={{ false: theme.colors.border, true: theme.colors.maroon }}
                      thumbColor="#FFFFFF"
                    />
                  </View>
                </View>
              </View>
            </View>
          )}
          </PageTransitionView>
        </ScrollView>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.screenPadding,
    paddingVertical: 12,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  diamondOuter: {
    width: 22,
    height: 22,
    borderRadius: 4,
    backgroundColor: theme.colors.maroon,
    transform: [{ rotate: '45deg' }],
    alignItems: 'center',
    justifyContent: 'center',
  },
  diamondInner: {
    width: 8,
    height: 8,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },
  topHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  switchBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
  },
  mobileNavStrip: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  mobileNavChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  mobileNavChipActive: {
    backgroundColor: theme.colors.maroon,
    borderColor: theme.colors.maroon,
  },
  bodyWrapper: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 230,
    backgroundColor: theme.colors.card,
    borderRightWidth: 1,
    borderRightColor: theme.colors.border,
  },
  sidebarContent: {
    padding: 12,
    gap: 3,
  },
  sidebarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
  },
  sidebarItemActive: {
    backgroundColor: theme.colors.maroon,
  },
  sidebarText: {
    color: theme.colors.textPrimary,
  },
  sidebarTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  mainArea: {
    flex: 1,
  },
  mainScrollContent: {
    padding: 20,
    paddingBottom: 80,
    maxWidth: 1120,
  },
  pageTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  kpiRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  kpiCard: {
    flex: 1,
    minWidth: 150,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 16,
  },
  deltaGreen: {
    color: theme.colors.success,
    marginTop: 4,
  },
  chartsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  panelCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 16,
    minWidth: 260,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },
  activeUsersPill: {
    backgroundColor: theme.colors.maroonLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
  },
  barChartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 150,
    paddingTop: 20,
    marginTop: 10,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  barTrack: {
    width: 22,
    height: 110,
    backgroundColor: theme.colors.background,
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    backgroundColor: theme.colors.maroon,
    borderRadius: 6,
  },
  donutCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 10,
    borderColor: theme.colors.maroon,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 14,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  filterPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  pillTab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  pillTabActive: {
    backgroundColor: theme.colors.maroon,
    borderColor: theme.colors.maroon,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 12,
    height: 40,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: theme.colors.textPrimary,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderSubtle,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
  },
  statusActive: {
    backgroundColor: theme.colors.successLight,
  },
  statusSuspended: {
    backgroundColor: theme.colors.errorLight,
  },
  approveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.successLight,
  },
  rejectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.errorLight,
  },
});
