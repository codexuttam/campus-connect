import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable, Modal, TextInput, ScrollView, Switch } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import {
  Settings,
  Layers,
  ExternalLink,
  LogOut,
  ShoppingBag,
  Bookmark,
  Tag,
  Plus,
  ChevronRight,
  X,
  ShieldCheck,
  IdCard,
  CheckCircle2,
} from 'lucide-react-native';
import {
  AppText,
  AppCard,
  AppAvatar,
  AppBadge,
  AppButton,
  IconButton,
  Divider,
} from '../../components/ui';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import {
  AnimatedChip,
  Reveal,
  ScalePressable,
  AnimatedProgressBar,
  AnimatedCounter,
  HolographicSheen,
  ArchitecturalGridBackdrop,
  NiuCrestMark,
  KineticPulseDot,
  LiveVerificationStrip,
  PageTransitionView,
  SlidingSegmentedControl,
} from '../../components/motion';
import {
  useMyListings,
  useSavedListings,
  useBlockedSellers,
  useUnblockSeller,
} from '../../features/marketplace/hooks/useMarketplace';
import { useCampusFeed } from '../../features/feed/hooks/useFeed';
import {
  usePopularCommunities,
  useTrendingProjects,
} from '../../features/explore/hooks/useExplore';
import { theme } from '../../theme';
import { useAuth } from '../../hooks/useAuth';
import { authStorage, SessionHealthSnapshot } from '../../services/auth/storage';
import { isDevRuntime } from '../../services/security';
import { useUIStore } from '../../store/useUIStore';

const PROFILE_PREFS_KEY = 'niuconnect.profilePrefs.v2';
const DEFAULT_BIO =
  '3rd Year CSE (AI/ML) at Noida International University. Building AI tools, competing in campus hackathons, and swapping textbooks with peers.';
const DEFAULT_SKILLS = ['AI / ML', 'React Native', 'NIU Coding Club', 'Hackathons'];

export default function ProfileScreen() {
  const router = useRouter();
  const {
    user,
    role,
    erpVisibility,
    logout,
    revokeAllSessions,
    updateSecurityPrefs,
    switchDevRole,
  } = useAuth();
  const { data: myActiveListings = [] } = useMyListings('active');
  const { data: savedListings = [] } = useSavedListings();
  const { data: blockedSellers = [] } = useBlockedSellers();
  const { data: feedData } = useCampusFeed({ filter: 'for-you', category: 'all' });
  const { data: communities = [] } = usePopularCommunities();
  const { data: projects = [] } = useTrendingProjects();
  const unblockMutation = useUnblockSeller();

  const joinedClubsCount = communities.filter((c) => c.isJoined).length;
  const savedPostsCount = (feedData?.posts || []).filter((p) => p.isSaved).length;
  const bookmarkedProjectsCount = projects.filter((p) => p.isBookmarked).length;
  const totalSavedBookmarks = savedPostsCount + bookmarkedProjectsCount;

  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const [isIdCardVisible, setIsIdCardVisible] = useState(false);
  const [idCardSide, setIdCardSide] = useState<'front' | 'back'>('front');
  const [sessionHealth, setSessionHealth] = useState<SessionHealthSnapshot | null>(null);
  const [bio, setBio] = useState(DEFAULT_BIO);
  const [draftBio, setDraftBio] = useState(DEFAULT_BIO);
  const [skills, setSkills] = useState<string[]>(DEFAULT_SKILLS);
  const [draftSkills, setDraftSkills] = useState<string[]>(DEFAULT_SKILLS);
  const [newSkillText, setNewSkillText] = useState('');
  const [pushEnabled, setPushEnabled] = useState(true);

  useEffect(() => {
    authStorage
      .getSessionHealth()
      .then(setSessionHealth)
      .catch(() => {});
  }, [user, role]);

  useEffect(() => {
    AsyncStorage.getItem(PROFILE_PREFS_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (typeof parsed.bio === 'string') {
          setBio(parsed.bio);
          setDraftBio(parsed.bio);
        }
        if (Array.isArray(parsed.skills) && parsed.skills.length > 0) {
          setSkills(parsed.skills);
          setDraftSkills(parsed.skills);
        }
        if (typeof parsed.pushEnabled === 'boolean') {
          setPushEnabled(parsed.pushEnabled);
        }
      })
      .catch(() => {});
  }, []);

  const savePrefs = (nextBio: string, nextPush: boolean, nextSkills: string[] = skills) => {
    setBio(nextBio);
    setPushEnabled(nextPush);
    setSkills(nextSkills);
    AsyncStorage.setItem(
      PROFILE_PREFS_KEY,
      JSON.stringify({ bio: nextBio, pushEnabled: nextPush, skills: nextSkills })
    ).catch(() => {});
  };

  const handleAddDraftSkill = () => {
    const trimmed = newSkillText.trim();
    if (!trimmed || draftSkills.length >= 8) return;
    if (draftSkills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setNewSkillText('');
      return;
    }
    setDraftSkills([...draftSkills, trimmed]);
    setNewSkillText('');
  };

  const fullName = user?.fullName || 'Uttamraj Singh';
  const course = user?.courseOrBranch || '3rd Year • CSE (AI/ML) • Section C';
  const collegeName = user?.collegeName || 'Noida International University';
  const gradYear = user?.graduationYear ? `Class of '${user.graduationYear.slice(-2)}` : "Class of '27";
  const isVerified = user?.collegeVerificationStatus === 'verified';

  const profileMilestones = [
    { label: 'Bio', done: bio.trim().length >= 20 },
    { label: '3+ Skills', done: skills.length >= 3 },
    { label: 'Clubs', done: joinedClubsCount > 0 },
    { label: 'Activity', done: myActiveListings.length > 0 || totalSavedBookmarks > 0 },
  ];
  const completedMilestones = profileMilestones.filter((m) => m.done).length;
  const profileCompletionPct = Math.round((completedMilestones / profileMilestones.length) * 100);

  const handleSignOut = async () => {
    await logout();
    router.replace('/(auth)/welcome');
  };

  return (
    <ScreenContainer scrollable safeTop padded={false}>
      <View style={styles.header}>
        <AppText variant="captionMedium" color="secondary" style={styles.kicker}>
          IDENTITY
        </AppText>
        <View style={styles.headerRow}>
          <AppText variant="h1" serif color="primary">
            Student Profile
          </AppText>
          <IconButton
            icon={
              <Settings
                size={theme.icons.sizes.header}
                color={theme.colors.textPrimary}
                strokeWidth={theme.icons.strokeWidth.default}
              />
            }
            variant="surface"
            size="sm"
            onPress={() => {
              setDraftBio(bio);
              setDraftSkills(skills);
              setNewSkillText('');
              setIsSettingsVisible(true);
            }}
            accessibilityLabel="Settings"
          />
        </View>
      </View>

      <View style={styles.content}>
        {/* Profile Identity Card */}
        <Reveal delay={30} distance={10} scaleIn>
        <AppCard variant="default" padding="lg" style={styles.identityCard}>
          <View style={styles.avatarRow}>
            <AppAvatar name={fullName} size="lg" borderColor={theme.colors.maroon} />
            <View style={styles.identityText}>
              <AppText variant="h2" serif color="primary">
                {fullName}
              </AppText>
              <AppText variant="bodySmall" color="secondary">
                {course}
              </AppText>
              <View style={styles.badgeRow}>
                <AppBadge label={gradYear} variant="maroon" size="sm" />
                <AppBadge label={collegeName} variant="olive" size="sm" />
                {isVerified ? (
                  <AppBadge label="Verified" variant="olive" size="sm" dot />
                ) : null}
              </View>
            </View>
          </View>

          <Divider spacing="sm" />

          <AppText variant="bodySmall" color="secondary" style={styles.bioText}>
            {bio}
          </AppText>

          <View style={styles.interestChipsRow}>
            {skills.map((tag) => (
              <View key={tag} style={styles.interestChip}>
                <AppText variant="caption" color="secondary" style={styles.interestChipText}>
                  {tag}
                </AppText>
              </View>
            ))}
          </View>

          <ScalePressable
            onPress={() => setIsIdCardVisible(true)}
            contentStyle={styles.idCardTrigger}
            accessibilityRole="button"
            accessibilityLabel="View Digital NIU Student ID Card"
          >
            <View style={styles.idCardTriggerLeft}>
              <IdCard size={16} color={theme.colors.maroon} />
              <AppText variant="captionMedium" style={styles.idCardTriggerText}>
                Open Verified NIU Digital ID
              </AppText>
            </View>
            <ChevronRight size={15} color={theme.colors.maroon} />
          </ScalePressable>
        </AppCard>
        </Reveal>

        {/* Student Dossier Strength Meter */}
        <Reveal delay={90} distance={10}>
        <AppCard variant="default" padding="md" style={styles.strengthCard}>
          <View style={styles.strengthHeader}>
            <View>
              <AppText variant="captionMedium" color="secondary" style={{ letterSpacing: 0.7 }}>
                DOSSIER STRENGTH
              </AppText>
              <AppText variant="bodySmallMedium" color="primary" style={{ marginTop: 2 }}>
                {profileCompletionPct === 100
                  ? 'Complete Academic Dossier'
                  : `${profileCompletionPct}% Complete · ${4 - completedMilestones} left`}
              </AppText>
            </View>
            <AppBadge
              label={`${profileCompletionPct}%`}
              variant={profileCompletionPct === 100 ? 'olive' : 'maroon'}
              size="sm"
            />
          </View>
          <AnimatedProgressBar
            percent={profileCompletionPct}
            height={6}
            style={{ marginBottom: 10 }}
          />
          <View style={styles.milestoneRow}>
            {profileMilestones.map((m) => (
              <View key={m.label} style={styles.milestonePill}>
                <CheckCircle2
                  size={12}
                  color={m.done ? theme.colors.olive : theme.colors.textMuted}
                />
                <AppText
                  variant="caption"
                  color={m.done ? 'primary' : 'muted'}
                  style={{ fontSize: 11 }}
                >
                  {m.label}
                </AppText>
              </View>
            ))}
          </View>
        </AppCard>
        </Reveal>

        {/* Security, Privacy & Active Session Shield */}
        <Reveal delay={120} distance={10}>
          <AppCard variant="default" padding="md" style={styles.strengthCard}>
            <View style={styles.strengthHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={16} color={theme.colors.olive} />
                <View>
                  <AppText variant="captionMedium" color="secondary" style={{ letterSpacing: 0.7 }}>
                    SECURITY & PRIVACY
                  </AppText>
                  <AppText variant="caption" color="muted">
                    {sessionHealth?.active
                      ? `Signed envelope · Expires in ${Math.max(1, Math.round(sessionHealth.expiresInMinutes / 60))}h`
                      : 'Signed session envelope active'}
                  </AppText>
                </View>
              </View>
              <AppBadge label={`RBAC · ${role.toUpperCase()}`} variant="olive" size="sm" live />
            </View>

            <View style={{ gap: 6 }}>
              <AppText variant="caption" color="secondary">
                ERP ID Visibility ({erpVisibility === 'private' ? 'NIU-24-•••89' : 'NIU-24-14789'})
              </AppText>
              <SlidingSegmentedControl
                options={[
                  { id: 'campus', label: 'Campus' },
                  { id: 'connections', label: 'Peers' },
                  { id: 'private', label: 'Hidden' },
                ]}
                selectedId={erpVisibility}
                onSelect={(val) => {
                  updateSecurityPrefs({ erpVisibility: val });
                  useUIStore
                    .getState()
                    .showToast(`ERP visibility set to ${val}`, 'info');
                }}
              />
            </View>

            {isDevRuntime() && (
              <View style={{ gap: 6 }}>
                <AppText variant="caption" color="muted">
                  Dev RBAC Role Switcher
                </AppText>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {(['student', 'organizer', 'admin'] as const).map((r) => (
                    <AnimatedChip
                      key={r}
                      label={r.charAt(0).toUpperCase() + r.slice(1)}
                      selected={role === r}
                      compact
                      onPress={() => {
                        switchDevRole(r);
                        useUIStore
                          .getState()
                          .showToast(`Active role → ${r.toUpperCase()}`, 'info');
                      }}
                    />
                  ))}
                </View>
              </View>
            )}

            <AppButton
              title="Revoke Active Session"
              variant="outline"
              size="sm"
              onPress={async () => {
                await revokeAllSessions();
                useUIStore.getState().showToast('Session token revoked & scrubbed', 'info');
                router.replace('/landing');
              }}
            />
          </AppCard>
        </Reveal>

        {/* NIU Book Exchange Activity Hub */}
        <Reveal delay={150} distance={10}>
        <AppCard variant="default" padding="md" style={styles.marketplaceHubCard}>
          <View style={styles.systemHeader}>
            <View style={[styles.iconTag, { backgroundColor: theme.colors.maroonLight }]}>
              <ShoppingBag size={18} color={theme.colors.maroon} />
            </View>
            <View style={styles.systemTitleCol}>
              <AppText variant="bodySmallMedium" color="primary">
                NIU Book Exchange
              </AppText>
              <AppText variant="caption" color="secondary">
                Listings, saved books & swaps
              </AppText>
            </View>
            <ScalePressable
              onPress={() => router.push('/marketplace/create')}
              pressedScale={0.94}
              contentStyle={styles.sellPill}
            >
              <Plus size={12} color="#FFFFFF" strokeWidth={2.5} />
              <AppText variant="caption" style={styles.sellPillText}>
                Sell
              </AppText>
            </ScalePressable>
          </View>

          <Divider spacing="sm" />

          <View style={styles.marketplaceActionGrid}>
            <Pressable
              onPress={() => router.push('/marketplace/my-listings')}
              style={styles.marketplaceActionItem}
            >
              <View style={styles.marketplaceActionLeft}>
                <Tag size={16} color={theme.colors.maroon} />
                <View>
                  <AppText variant="bodySmallMedium" color="primary">
                    My Listings
                  </AppText>
                  <AppText variant="caption" color="secondary">
                    {myActiveListings.length} active on campus
                  </AppText>
                </View>
              </View>
              <ChevronRight size={16} color={theme.colors.textSecondary} />
            </Pressable>

            <Pressable
              onPress={() => router.push('/marketplace/saved')}
              style={styles.marketplaceActionItem}
            >
              <View style={styles.marketplaceActionLeft}>
                <Bookmark size={16} color={theme.colors.olive} />
                <View>
                  <AppText variant="bodySmallMedium" color="primary">
                    Saved Items
                  </AppText>
                  <AppText variant="caption" color="secondary">
                    {savedListings.length} bookmarked
                  </AppText>
                </View>
              </View>
              <ChevronRight size={16} color={theme.colors.textSecondary} />
            </Pressable>
          </View>

          <AppButton
            title="Browse NIU Book Exchange"
            variant="outline"
            size="sm"
            onPress={() => router.push('/marketplace')}
            style={{ marginTop: 10 }}
          />
        </AppCard>
        </Reveal>

        {/* System & Architecture Quick Access */}
        <Reveal delay={200} distance={10}>
        <AppCard variant="surface" padding="md" style={styles.systemCard}>
          <View style={styles.systemHeader}>
            <View style={styles.iconTag}>
              <Layers size={18} color={theme.colors.maroon} />
            </View>
            <View style={styles.systemTitleCol}>
              <AppText variant="bodySmallMedium" color="primary">
                Design System
              </AppText>
              <AppText variant="caption" color="secondary">
                Tokens, motion & UI primitives
              </AppText>
            </View>
          </View>

          <Divider spacing="sm" />

          <AppButton
            title="Open Component Showcase"
            variant="outline"
            size="sm"
            trailingIcon={
              <ExternalLink size={14} color={theme.colors.maroon} strokeWidth={2} />
            }
            onPress={() => router.push('/showcase')}
            style={styles.showcaseButton}
          />
        </AppCard>
        </Reveal>

        {/* Live Campus Activity Stats */}
        <Reveal delay={250} distance={10} style={styles.statsRow}>
          <View style={{ flex: 1 }}>
            <AppCard
              variant="default"
              padding="md"
              onPress={() => router.push('/(tabs)/explore')}
              style={styles.statBox}
            >
              <AppText variant="caption" color="secondary">
                CLUBS
              </AppText>
              <AnimatedCounter
                value={joinedClubsCount}
                variant="h2"
                style={{ color: theme.colors.maroon }}
              />
            </AppCard>
          </View>

          <View style={{ flex: 1 }}>
            <AppCard
              variant="default"
              padding="md"
              onPress={() => router.push('/saved-bookmarks')}
              style={styles.statBox}
            >
              <AppText variant="caption" color="secondary">
                SAVED
              </AppText>
              <AnimatedCounter
                value={totalSavedBookmarks}
                variant="h2"
                delay={140}
                style={{ color: theme.colors.olive }}
              />
            </AppCard>
          </View>

          <View style={{ flex: 1 }}>
            <AppCard
              variant="default"
              padding="md"
              onPress={() => router.push('/marketplace/my-listings')}
              style={styles.statBox}
            >
              <AppText variant="caption" color="secondary">
                LISTINGS
              </AppText>
              <AnimatedCounter
                value={myActiveListings.length}
                variant="h2"
                delay={200}
                style={{ color: theme.colors.textPrimary }}
              />
            </AppCard>
          </View>
        </Reveal>

        {/* Saved Discussions & Projects Shortcut */}
        <Pressable
          onPress={() => router.push('/saved-bookmarks')}
          style={styles.savedBookmarksCard}
        >
          <View style={styles.marketplaceActionLeft}>
            <Bookmark size={16} color={theme.colors.maroon} />
            <View>
              <AppText variant="bodySmallMedium" color="primary">
                Saved Discussions & Projects
              </AppText>
              <AppText variant="caption" color="secondary">
                {savedPostsCount} posts · {bookmarkedProjectsCount} projects bookmarked
              </AppText>
            </View>
          </View>
          <ChevronRight size={16} color={theme.colors.textSecondary} />
        </Pressable>

        {/* Portal Shortcuts (Admin Portal & Public Website) */}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: theme.spacing.md }}>
          <AppButton
            title="Open Admin Portal"
            variant="primary"
            size="sm"
            onPress={() => router.push('/admin')}
            style={{ flex: 1 }}
          />
          <AppButton
            title="Public Website"
            variant="outline"
            size="sm"
            onPress={() => router.push('/landing')}
            style={{ flex: 1 }}
          />
        </View>

        {/* Authentication & Session Management Action */}
        <View style={styles.sessionCard}>
          <AppButton
            title="Sign Out of NIU Connect"
            variant="secondary"
            size="md"
            fullWidth
            leadingIcon={
              <LogOut
                size={16}
                color={theme.colors.textPrimary}
                strokeWidth={theme.icons.strokeWidth.default}
              />
            }
            onPress={handleSignOut}
          />
        </View>
      </View>

      {/* Settings & Campus Safety Modal */}
      <Modal
        visible={isSettingsVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsSettingsVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={styles.modalDismiss}
            onPress={() => setIsSettingsVisible(false)}
          />
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <AppText variant="h3" serif color="primary">
                Profile & Safety Settings
              </AppText>
              <Pressable
                onPress={() => setIsSettingsVisible(false)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Close settings"
              >
                <X size={18} color={theme.colors.textPrimary} />
              </Pressable>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <AppText variant="captionMedium" color="secondary" style={styles.modalLabel}>
                ACADEMIC BIO
              </AppText>
              <TextInput
                style={styles.bioInput}
                value={draftBio}
                onChangeText={setDraftBio}
                multiline
                numberOfLines={3}
                maxLength={220}
                placeholder="Share your research interests or study goals..."
                placeholderTextColor={theme.colors.textMuted}
              />

              <AppText variant="captionMedium" color="secondary" style={[styles.modalLabel, { marginTop: 14 }]}>
                SKILLS & CAMPUS INTERESTS ({draftSkills.length}/8)
              </AppText>
              <View style={styles.skillAddRow}>
                <TextInput
                  style={styles.skillInput}
                  value={newSkillText}
                  onChangeText={setNewSkillText}
                  onSubmitEditing={handleAddDraftSkill}
                  placeholder="e.g. Python, Robotics, Debate..."
                  placeholderTextColor={theme.colors.textMuted}
                  maxLength={24}
                />
                <Pressable
                  onPress={handleAddDraftSkill}
                  style={styles.skillAddBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Add skill"
                >
                  <Plus size={14} color="#FFFFFF" />
                  <AppText variant="captionMedium" style={{ color: '#FFFFFF' }}>
                    Add
                  </AppText>
                </Pressable>
              </View>
              <View style={styles.draftSkillsWrap}>
                {draftSkills.map((tag) => (
                  <View key={tag} style={styles.draftSkillChip}>
                    <AppText variant="caption" color="primary">
                      {tag}
                    </AppText>
                    <Pressable
                      onPress={() => setDraftSkills(draftSkills.filter((s) => s !== tag))}
                      hitSlop={6}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${tag}`}
                    >
                      <X size={12} color={theme.colors.textSecondary} />
                    </Pressable>
                  </View>
                ))}
              </View>

              <View style={styles.settingToggleRow}>
                <View style={{ flex: 1, marginRight: 12 }}>
                  <AppText variant="bodySmallMedium" color="primary">
                    Campus Activity Alerts
                  </AppText>
                  <AppText variant="caption" color="secondary">
                    Notify on marketplace messages and post replies
                  </AppText>
                </View>
                <Switch
                  value={pushEnabled}
                  onValueChange={(val) => savePrefs(bio, val)}
                  trackColor={{ false: theme.colors.border, true: theme.colors.maroon }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <AppText variant="captionMedium" color="secondary" style={[styles.modalLabel, { marginTop: 16 }]}>
                BLOCKED MARKETPLACE SELLERS ({blockedSellers.length})
              </AppText>
              {blockedSellers.length === 0 ? (
                <View style={styles.emptyBlockedBox}>
                  <ShieldCheck size={16} color={theme.colors.olive} />
                  <AppText variant="caption" color="secondary">
                    No sellers blocked. You can hide any seller from a listing page.
                  </AppText>
                </View>
              ) : (
                <View style={styles.blockedList}>
                  {blockedSellers.map((sellerId) => (
                    <View key={sellerId} style={styles.blockedRow}>
                      <AppText variant="bodySmall" color="primary">
                        Seller #{sellerId.slice(-8)}
                      </AppText>
                      <Pressable
                        onPress={() => unblockMutation.mutate(sellerId)}
                        style={styles.unblockBtn}
                      >
                        <AppText variant="captionMedium" style={styles.unblockText}>
                          Unblock
                        </AppText>
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}
            </ScrollView>

            <View style={styles.modalFooter}>
              <AppButton
                title="Save Profile Settings"
                variant="primary"
                fullWidth
                onPress={() => {
                  savePrefs(
                    draftBio.trim() || DEFAULT_BIO,
                    pushEnabled,
                    draftSkills.length > 0 ? draftSkills : DEFAULT_SKILLS
                  );
                  setIsSettingsVisible(false);
                  useUIStore.getState().showToast('Student dossier updated', 'success');
                }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Verified NIU Digital Student ID Card Modal */}
      <Modal
        visible={isIdCardVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsIdCardVisible(false)}
      >
        <View style={styles.idModalBackdrop}>
          <Reveal distance={14} scaleIn duration={300} style={{ width: '100%', alignItems: 'center' }}>
          <View style={styles.idCardFrame}>
            <View style={[styles.idCardTopBand, { position: 'relative', overflow: 'hidden' }]}>
              <ArchitecturalGridBackdrop stroke="#FFFFFF" opacity={0.14} />
              <HolographicSheen tint="rgba(255, 255, 255, 0.22)" duration={3000} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <NiuCrestMark size={28} inverted />
                <View>
                  <AppText variant="captionMedium" style={styles.idUniversityKicker}>
                    NOIDA INTERNATIONAL UNIVERSITY
                  </AppText>
                  <AppText variant="h3" serif style={styles.idCardBrand}>
                    NIU Connect Digital ID
                  </AppText>
                </View>
              </View>
              <Pressable
                onPress={() => setIsIdCardVisible(false)}
                style={styles.idCloseBtn}
                accessibilityRole="button"
                accessibilityLabel="Close Digital ID"
              >
                <X size={16} color="#FFFFFF" />
              </Pressable>
            </View>

            <View style={[styles.idCardBody, { position: 'relative', overflow: 'hidden' }]}>
              <ArchitecturalGridBackdrop opacity={0.04} />
              <SlidingSegmentedControl
                options={[
                  { id: 'front', label: 'Identity' },
                  { id: 'back', label: 'Access Zones' },
                ]}
                selectedId={idCardSide}
                onSelect={setIdCardSide}
              />

              <PageTransitionView transitionKey={idCardSide}>
                {idCardSide === 'front' ? (
                  <View style={{ gap: 14 }}>
                    <View style={styles.idProfileRow}>
                      <AppAvatar
                        name={fullName}
                        size="lg"
                        showLiveDot
                        borderColor={theme.colors.maroon}
                      />
                      <View style={{ flex: 1 }}>
                        <AppText variant="h3" serif color="primary">
                          {fullName}
                        </AppText>
                        <AppText variant="caption" color="secondary" style={{ marginTop: 2 }}>
                          {course}
                        </AppText>
                        <View style={styles.idVerifiedPill}>
                          <KineticPulseDot size={5} color={theme.colors.success} />
                          <AppText variant="captionMedium" style={styles.idVerifiedText}>
                            {isVerified ? 'Verified NIU Student' : 'Active Campus Member'}
                          </AppText>
                        </View>
                      </View>
                    </View>

                    <View style={styles.idMetaGrid}>
                      <View style={styles.idMetaCell}>
                        <AppText variant="caption" color="muted">
                          ERP ID
                        </AppText>
                        <AppText variant="bodySmallMedium" color="primary">
                          {erpVisibility === 'private' ? 'NIU-24-•••89' : user?.erpId || 'NIU-24-14789'}
                        </AppText>
                      </View>
                      <View style={styles.idMetaCell}>
                        <AppText variant="caption" color="muted">
                          BATCH
                        </AppText>
                        <AppText variant="bodySmallMedium" color="primary">
                          {gradYear}
                        </AppText>
                      </View>
                      <View style={styles.idMetaCell}>
                        <AppText variant="caption" color="muted">
                          CAMPUS EMAIL
                        </AppText>
                        <AppText variant="captionMedium" color="primary" numberOfLines={1}>
                          {user?.email || 'uttamraj.singh@niu.edu.in'}
                        </AppText>
                      </View>
                      <View style={styles.idMetaCell}>
                        <AppText variant="caption" color="muted">
                          VALID THRU
                        </AppText>
                        <AppText variant="bodySmallMedium" color="primary">
                          May 2027
                        </AppText>
                      </View>
                    </View>
                  </View>
                ) : (
                  <View style={{ gap: 8 }}>
                    {[
                      { zone: 'Central Library · Reading Halls', hours: '08:00 – 23:00' },
                      { zone: 'SET Block B · AI & IoT Labs', hours: 'Cleared' },
                      { zone: 'Main Auditorium & Seminar Halls', hours: 'Cleared' },
                      { zone: 'Yamuna Expressway Campus Gate', hours: '24/7 Entry' },
                    ].map((item) => (
                      <View key={item.zone} style={styles.idAccessRow}>
                        <View style={{ flex: 1 }}>
                          <AppText variant="bodySmallMedium" color="primary">
                            {item.zone}
                          </AppText>
                          <AppText variant="caption" color="secondary">
                            {item.hours}
                          </AppText>
                        </View>
                        <AppBadge label="Active" variant="olive" size="sm" live />
                      </View>
                    ))}
                  </View>
                )}
              </PageTransitionView>

              <LiveVerificationStrip
                seed={`${user?.id || 'usr_niu'}:${user?.erpId || 'NIU-24-14789'}`}
              />

              <View style={styles.idBarcodeBox}>
                <View style={styles.idBarcodeStrip}>
                  {[3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 2, 1, 4, 1, 2, 3].map(
                    (w, idx) => (
                      <View
                        key={idx}
                        style={[
                          styles.idBarcodeBar,
                          { width: w * 2, opacity: idx % 2 === 0 ? 0.88 : 0.45 },
                        ]}
                      />
                    )
                  )}
                </View>
                <AppText variant="caption" color="muted" style={styles.idBarcodeCode}>
                  NIU • SET • 2414789 • YAMUNA EXPRESSWAY
                </AppText>
              </View>
            </View>
          </View>
          </Reveal>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
  },
  kicker: {
    letterSpacing: theme.letterSpacing.wider,
    marginBottom: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  content: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingBottom: theme.spacing.huge,
  },
  identityCard: {
    marginBottom: theme.spacing.lg,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  identityText: {
    marginLeft: theme.spacing.lg,
    flex: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.sm,
  },
  bioText: {
    lineHeight: 19,
    marginBottom: 10,
  },
  interestChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  interestChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  interestChipText: {
    fontSize: 11,
    fontWeight: '500',
  },
  systemCard: {
    marginBottom: theme.spacing.lg,
  },
  marketplaceHubCard: {
    marginBottom: theme.spacing.lg,
  },
  sellPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: theme.colors.maroon,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radius.full,
  },
  sellPillText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 11,
  },
  marketplaceActionGrid: {
    gap: 8,
  },
  marketplaceActionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  marketplaceActionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  systemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconTag: {
    width: 36,
    height: 36,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.sm,
  },
  systemTitleCol: {
    flex: 1,
  },
  showcaseButton: {
    marginTop: theme.spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  savedBookmarksCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.card,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.lg,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.lg,
  },
  roleStat: {
    marginTop: 4,
  },
  sessionCard: {
    marginTop: theme.spacing.sm,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(32, 32, 39, 0.48)',
    justifyContent: 'flex-end',
  },
  idAccessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 10,
  },
  modalDismiss: {
    flex: 1,
  },
  modalSheet: {
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: theme.radius.xl,
    borderTopRightRadius: theme.radius.xl,
    maxHeight: '80%',
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.screenPadding,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border,
  },
  modalBody: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: 14,
  },
  modalLabel: {
    fontSize: 10.5,
    letterSpacing: 0.7,
    marginBottom: 6,
  },
  bioInput: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 10,
    fontSize: 13.5,
    fontFamily: theme.fontFamilies.sans.regular,
    color: theme.colors.textPrimary,
    minHeight: 74,
    textAlignVertical: 'top',
    marginBottom: 14,
  },
  settingToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 12,
  },
  emptyBlockedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 10,
  },
  blockedList: {
    gap: 8,
  },
  blockedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  unblockBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.maroonLight,
  },
  unblockText: {
    color: theme.colors.maroon,
    fontSize: 11,
  },
  modalFooter: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: 14,
  },
  idCardTrigger: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.maroonLight,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  idCardTriggerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  idCardTriggerText: {
    color: theme.colors.maroon,
  },
  idModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(32, 32, 39, 0.56)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  idCardFrame: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
  },
  idCardTopBand: {
    backgroundColor: theme.colors.maroon,
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  idUniversityKicker: {
    color: '#E8E8EC',
    letterSpacing: 1.1,
    fontSize: 10,
  },
  idCardBrand: {
    color: '#FFFFFF',
    marginTop: 2,
  },
  idCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  idCardBody: {
    padding: 18,
    gap: 16,
  },
  idProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  idVerifiedPill: {
    marginTop: 6,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  idVerifiedText: {
    color: theme.colors.olive,
    fontSize: 11,
  },
  idMetaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  idMetaCell: {
    width: '47%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 2,
  },
  idBarcodeBox: {
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    gap: 6,
  },
  idBarcodeStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    height: 32,
  },
  idBarcodeBar: {
    height: 28,
    backgroundColor: theme.colors.textPrimary,
    borderRadius: 1,
  },
  idBarcodeCode: {
    letterSpacing: 1.2,
    fontSize: 10,
  },
  skillAddRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  skillInput: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: theme.colors.textPrimary,
    fontFamily: theme.fontFamilies.sans.regular,
  },
  skillAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: theme.colors.maroon,
    borderRadius: theme.radius.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  draftSkillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  draftSkillChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  strengthCard: {
    marginBottom: theme.spacing.md,
    gap: 10,
  },
  strengthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  strengthTrack: {
    height: 7,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
    overflow: 'hidden',
  },
  strengthFill: {
    height: '100%',
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.maroon,
  },
  milestoneRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  milestonePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
});
