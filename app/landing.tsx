import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  TextInput,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Calendar,
  Code2,
  BookOpen,
  Video,
  Users,
  Bell,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react-native';
import { ScreenContainer } from '../components/common/ScreenContainer';
import { AppText } from '../components/ui/AppText';
import { AppButton } from '../components/ui/AppButton';
import {
  NiuCrestMark,
  ArchitecturalGridBackdrop,
  HolographicSheen,
  KineticPulseDot,
  Reveal,
  ScalePressable,
  PageTransitionView,
  AnimatedCounter,
  AnimatedProgressBar,
  SlidingSegmentedControl,
} from '../components/motion';
import { parseCapacityRatio } from '../features/campus/utils/capacity';
import { useUIStore } from '../store/useUIStore';
import { theme } from '../theme';

type PublicPageTab =
  | 'landing'
  | 'features'
  | 'communities'
  | 'events'
  | 'about'
  | 'login'
  | 'signup'
  | 'forgot';

const FEATURE_TILES = [
  {
    id: 'events',
    label: 'Events & Sessions',
    desc: 'Fests, talks & 1-tap digital passes.',
    icon: Calendar,
    route: '/campus/events',
  },
  {
    id: 'hackathons',
    label: 'Hackathons',
    desc: 'CodeSprint, SIH rounds & squad builder.',
    icon: Code2,
    route: '/campus/hackathons',
  },
  {
    id: 'books',
    label: 'Book Exchange',
    desc: 'Peer textbooks & notes in ₹.',
    icon: BookOpen,
    route: '/marketplace',
  },
  {
    id: 'webinars',
    label: 'Webinars',
    desc: 'Live mentor sessions & speaker Q&A.',
    icon: Video,
    route: '/campus/webinars',
  },
  {
    id: 'communities',
    label: 'Communities',
    desc: '128 verified technical & cultural clubs.',
    icon: Users,
    route: '/campus/communities',
  },
  {
    id: 'announcements',
    label: 'Announcements',
    desc: 'Circulars, exam notices & library hours.',
    icon: Bell,
    route: '/(tabs)',
  },
];

export default function PublicLandingScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 860;

  const [activePage, setActivePage] = useState<PublicPageTab>('landing');
  const [emailInput, setEmailInput] = useState('uttamraj.singh@niu.edu.in');
  const [nameInput, setNameInput] = useState('Uttamraj Singh');
  const [erpInput, setErpInput] = useState('NIU-24-14789');
  const [passwordInput, setPasswordInput] = useState('••••••••••');

  return (
    <ScreenContainer scrollable safeTop padded={false} style={styles.container}>
      {/* ================= PUBLIC WEBSITE TOP NAVBAR ================= */}
      <View style={styles.navbar}>
        <Pressable
          onPress={() => setActivePage('landing')}
          style={styles.brandRow}
        >
          <NiuCrestMark size={28} />
          <AppText variant="h2" serif style={styles.brandTitle}>
            NIU Connect
          </AppText>
        </Pressable>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.navLinksRow}
        >
          {(
            [
              { id: 'landing', label: 'Home' },
              { id: 'features', label: 'Features' },
              { id: 'communities', label: 'Communities' },
              { id: 'events', label: 'Events' },
              { id: 'about', label: 'About' },
            ] as const
          ).map((nav) => {
            const isSelected = activePage === nav.id;
            return (
              <Pressable
                key={nav.id}
                onPress={() => setActivePage(nav.id)}
                style={[styles.navLinkBtn, isSelected && styles.navLinkBtnActive]}
              >
                <AppText
                  variant="bodySmallMedium"
                  style={isSelected ? styles.navLinkTextActive : styles.navLinkText}
                >
                  {nav.label}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.navActions}>
          <Pressable
            onPress={() => setActivePage('login')}
            style={styles.loginBtn}
          >
            <AppText variant="captionMedium" color="primary">
              Log In
            </AppText>
          </Pressable>
          <Pressable
            onPress={() => setActivePage('signup')}
            style={styles.getStartedBtn}
          >
            <AppText variant="captionMedium" style={styles.getStartedText}>
              Get Started
            </AppText>
          </Pressable>
          <Pressable
            onPress={() => router.push('/(tabs)')}
            style={styles.dashboardBtn}
          >
            <AppText variant="captionMedium" style={styles.dashboardBtnText}>
              Student App →
            </AppText>
          </Pressable>
        </View>
      </View>

      {/* ================= HERO SECTION (ALWAYS VISIBLE ON LANDING) ================= */}
      <PageTransitionView transitionKey={activePage}>
      {activePage === 'landing' && (
        <View style={styles.pageContent}>
          <View style={[styles.heroCard, isWide && styles.heroCardWide]}>
            <ArchitecturalGridBackdrop opacity={0.055} />
            <View style={styles.diamondBgTop} />
            <View style={styles.diamondBgBottom} />

            <View style={[styles.heroLeft, isWide && { flex: 1.15 }]}>
              <Reveal delay={40} distance={8}>
                <View style={styles.uniBadge}>
                  <KineticPulseDot size={6} color={theme.colors.maroon} />
                  <AppText variant="captionMedium" color="primary">
                    Noida International University · ERP Verified
                  </AppText>
                </View>
              </Reveal>

              <Reveal delay={110} distance={10}>
                <AppText variant="h1" serif style={styles.heroHeading}>
                  NIU Connect
                </AppText>
                <AppText variant="h2" serif style={styles.heroSubheading}>
                  Your Campus. Your Community.
                </AppText>
              </Reveal>

              <Reveal delay={170} distance={8}>
                <AppText variant="body" color="secondary" style={styles.heroDescription}>
                  Hackathons, verified societies, academic resources, and peer book exchange in one institutional space.
                </AppText>
              </Reveal>

              <Reveal delay={230} distance={8}>
                <View style={styles.heroCtaRow}>
                  <ScalePressable
                    onPress={() => router.push('/(tabs)')}
                    contentStyle={styles.joinBtn}
                  >
                    <AppText variant="button" style={styles.joinBtnText}>
                      Enter NIU Connect
                    </AppText>
                    <ArrowRight size={16} color="#FFFFFF" />
                  </ScalePressable>

                  <ScalePressable
                    onPress={() => router.push('/admin')}
                    contentStyle={styles.organizerBtn}
                  >
                    <AppText variant="button" color="primary">
                      Admin Portal
                    </AppText>
                  </ScalePressable>

                  <ScalePressable
                    onPress={() => router.push('/marketplace')}
                    contentStyle={[styles.organizerBtn, { flexDirection: 'row', alignItems: 'center', gap: 6 }]}
                  >
                    <BookOpen size={15} color={theme.colors.maroon} />
                    <AppText variant="button" style={{ color: theme.colors.maroon }}>
                      Book Exchange
                    </AppText>
                  </ScalePressable>
                </View>
              </Reveal>

              <Reveal delay={290} distance={8}>
                <View style={styles.heroStatsStrip}>
                  <View>
                    <AnimatedCounter
                      value={4862}
                      suffix="+"
                      variant="h3"
                      style={{ color: theme.colors.maroon }}
                    />
                    <AppText variant="caption" color="secondary">
                      Verified Students
                    </AppText>
                  </View>
                  <View style={styles.statDivider} />
                  <View>
                    <AnimatedCounter
                      value={128}
                      variant="h3"
                      delay={140}
                      style={{ color: theme.colors.maroon }}
                    />
                    <AppText variant="caption" color="secondary">
                      Societies
                    </AppText>
                  </View>
                  <View style={styles.statDivider} />
                  <View>
                    <AnimatedCounter
                      value={36}
                      suffix="+"
                      variant="h3"
                      delay={200}
                      style={{ color: theme.colors.maroon }}
                    />
                    <AppText variant="caption" color="secondary">
                      Campus Events
                    </AppText>
                  </View>
                  <View style={styles.statDivider} />
                  <View>
                    <AnimatedCounter
                      value={3}
                      prefix="₹"
                      suffix="L+"
                      formatCommas={false}
                      variant="h3"
                      delay={260}
                      style={{ color: theme.colors.maroon }}
                    />
                    <AppText variant="caption" color="secondary">
                      Prize Pools
                    </AppText>
                  </View>
                </View>
              </Reveal>
            </View>

            {/* Right: NIU Campus Dome Visual Card */}
            <Reveal delay={180} distance={12} scaleIn style={[styles.heroRight, isWide && { flex: 0.95 }]}>
              <View style={styles.campusPhotoFrame}>
                <Image
                  source={{
                    uri: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80',
                  }}
                  style={styles.campusPhoto}
                  resizeMode="cover"
                />
                <HolographicSheen tint="rgba(255, 255, 255, 0.2)" />
                <View style={styles.campusOverlayBadge}>
                  <ShieldCheck size={15} color={theme.colors.maroon} />
                  <AppText variant="captionMedium" color="primary" style={{ flex: 1 }}>
                    NIU Greater Noida Campus · Verified ERP Network
                  </AppText>
                  <KineticPulseDot size={6} color={theme.colors.success} />
                </View>
              </View>
            </Reveal>
          </View>

          {/* 6 Feature Cards Strip */}
          <View style={styles.featureTilesRow}>
            {FEATURE_TILES.map((tile, idx) => {
              const Icon = tile.icon;
              return (
                <Reveal
                  key={tile.id}
                  index={idx}
                  delay={180 + idx * 45}
                  style={isWide ? { width: '15.5%' } : { width: '48%' }}
                >
                  <ScalePressable
                    onPress={() => router.push(tile.route as any)}
                    contentStyle={styles.featureTile}
                  >
                    <View style={styles.featureTileIcon}>
                      <Icon size={20} color={theme.colors.maroon} />
                    </View>
                    <AppText
                      variant="captionMedium"
                      color="primary"
                      align="center"
                      style={styles.featureTileLabel}
                    >
                      {tile.label}
                    </AppText>
                  </ScalePressable>
                </Reveal>
              );
            })}
          </View>
        </View>
      )}

      {/* ================= FEATURES PAGE ================= */}
      {activePage === 'features' && (
        <View style={styles.pageContent}>
          <View style={styles.sectionHeaderBlock}>
            <AppText variant="captionMedium" style={styles.sectionKicker}>
              PLATFORM CAPABILITIES
            </AppText>
            <AppText variant="h1" serif color="primary">
              Built for NIU Scholars
            </AppText>
            <AppText variant="bodySmall" color="secondary" style={{ marginTop: 4 }}>
              One institutional network across all campus schools.
            </AppText>
          </View>

          <View style={styles.grid3Col}>
            {FEATURE_TILES.map((f) => {
              const Icon = f.icon;
              return (
                <View
                  key={f.id}
                  style={[styles.detailCard, isWide ? { width: '31.8%' } : { width: '100%' }]}
                >
                  <View style={styles.featureTileIcon}>
                    <Icon size={20} color={theme.colors.maroon} />
                  </View>
                  <AppText variant="h3" serif color="primary" style={{ marginTop: 10 }}>
                    {f.label}
                  </AppText>
                  <AppText variant="bodySmall" color="secondary" style={{ marginTop: 4, marginBottom: 12 }}>
                    {f.desc}
                  </AppText>
                  <AppButton
                    title={`Explore ${f.label}`}
                    variant="outline"
                    size="sm"
                    onPress={() => router.push(f.route as any)}
                  />
                </View>
              );
            })}
          </View>
        </View>
      )}

      {/* ================= COMMUNITIES PREVIEW PAGE ================= */}
      {activePage === 'communities' && (
        <View style={styles.pageContent}>
          <View style={styles.sectionHeaderBlock}>
            <AppText variant="captionMedium" style={styles.sectionKicker}>
              128 ACTIVE STUDENT CLUBS
            </AppText>
            <AppText variant="h1" serif color="primary">
              NIU Communities Preview
            </AppText>
          </View>

          <View style={styles.grid3Col}>
            {[
              { name: 'NIU Coding Club', members: '1,242 members', posts: '3,890 posts', tag: 'Technical' },
              { name: 'AI/ML Study Group', members: '846 members', posts: '2,114 posts', tag: 'Research' },
              { name: 'Cricket @ NIU', members: '642 members', posts: '1,376 posts', tag: 'Sports' },
              { name: 'Books & Resources', members: '510 members', posts: '980 posts', tag: 'Academic' },
              { name: 'Design & Creative', members: '398 members', posts: '601 posts', tag: 'Design' },
              { name: 'NIU Robotics & IoT Club', members: '460 members', posts: '820 posts', tag: 'Hardware' },
            ].map((c) => (
              <View
                key={c.name}
                style={[styles.detailCard, isWide ? { width: '31.8%' } : { width: '100%' }]}
              >
                <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                  {c.tag}
                </AppText>
                <AppText variant="h3" serif color="primary" style={{ marginTop: 4 }}>
                  {c.name}
                </AppText>
                <AppText variant="caption" color="secondary" style={{ marginTop: 4, marginBottom: 12 }}>
                  {c.members} · {c.posts}
                </AppText>
                <AppButton
                  title="Open Community"
                  variant="primary"
                  size="sm"
                  onPress={() => router.push('/campus/communities')}
                />
              </View>
            ))}
          </View>
        </View>
      )}

      {/* ================= EVENTS PREVIEW PAGE ================= */}
      {activePage === 'events' && (
        <View style={styles.pageContent}>
          <View style={styles.sectionHeaderBlock}>
            <AppText variant="captionMedium" style={styles.sectionKicker}>
              HACKATHONS, WEBINARS & CAMPUS SESSIONS
            </AppText>
            <AppText variant="h1" serif color="primary">
              Upcoming Events at NIU
            </AppText>
          </View>

          <View style={styles.grid3Col}>
            {[
              {
                title: "NIU CodeSprint '26",
                date: '5 - 6 Dec 2025 • 24 Hr Hackathon',
                reg: '412 / 500 Registered',
                route: '/campus/hackathons',
              },
              {
                title: 'AI in Real World – Dr. R. Kulkarni',
                date: '8 Dec 2025, 4:00 PM • Live Webinar',
                reg: '745 / 1,000 Registered',
                route: '/campus/webinars',
              },
              {
                title: 'Tech Talk Series #3',
                date: '10 Dec 2025, 2:00 PM • Seminar Hall',
                reg: '356 / 400 Registered',
                route: '/campus/events',
              },
            ].map((ev, idx) => {
              const pct = parseCapacityRatio(ev.reg).percent;
              return (
                <View
                  key={ev.title}
                  style={[styles.detailCard, isWide ? { width: '31.8%' } : { width: '100%' }]}
                >
                  <AppText variant="h3" serif color="primary">
                    {ev.title}
                  </AppText>
                  <AppText variant="caption" color="secondary" style={{ marginTop: 4 }}>
                    {ev.date}
                  </AppText>
                  <View style={{ marginVertical: 10, gap: 5 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                        {ev.reg}
                      </AppText>
                      <AppText variant="captionMedium" color="secondary">
                        {pct}%
                      </AppText>
                    </View>
                    <AnimatedProgressBar percent={pct} height={4} delay={80 + idx * 60} />
                  </View>
                  <AppButton
                    title="View & Register"
                    variant="primary"
                    size="sm"
                    onPress={() => router.push(ev.route as any)}
                  />
                </View>
              );
            })}
          </View>
        </View>
      )}

      {/* ================= ABOUT NIU CONNECT PAGE ================= */}
      {activePage === 'about' && (
        <View style={styles.pageContent}>
          <View style={styles.detailCard}>
            <AppText variant="captionMedium" style={styles.sectionKicker}>
              ABOUT NIU CONNECT
            </AppText>
            <AppText variant="h1" serif color="primary" style={{ marginBottom: 10 }}>
              Built for Noida International University
            </AppText>
            <AppText variant="body" color="secondary" style={{ lineHeight: 22, marginBottom: 16 }}>
              Verified ERP-backed network connecting Engineering, Sciences, Business, Law, and Medical cohorts at Noida International University.
            </AppText>
            <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
              <AppButton
                title="Enter Student Dashboard"
                variant="primary"
                size="sm"
                onPress={() => router.push('/(tabs)')}
              />
              <AppButton
                title="Open Admin Portal"
                variant="outline"
                size="sm"
                onPress={() => router.push('/admin')}
              />
            </View>
          </View>
        </View>
      )}

      {/* ================= LOGIN / SIGN UP / FORGOT PASSWORD PREVIEWS ================= */}
      {(activePage === 'login' || activePage === 'signup' || activePage === 'forgot') && (
        <View style={styles.authPreviewWrapper}>
          <View style={styles.authCard}>
            <View style={styles.brandRow}>
              <NiuCrestMark size={26} />
              <AppText variant="h2" serif style={styles.brandTitle}>
                NIU Connect
              </AppText>
            </View>

            <SlidingSegmentedControl
              options={[
                { id: 'login', label: 'Log In' },
                { id: 'signup', label: 'Sign Up' },
                { id: 'forgot', label: 'Reset' },
              ]}
              selectedId={activePage}
              onSelect={(id) => setActivePage(id)}
              style={{ marginTop: 14 }}
            />

            <AppText variant="h2" serif color="primary" style={{ marginTop: 14 }}>
              {activePage === 'login'
                ? 'Student Sign In'
                : activePage === 'signup'
                ? 'Verify NIU Account'
                : 'Password Recovery'}
            </AppText>
            <AppText variant="caption" color="secondary" style={{ marginBottom: 14 }}>
              {activePage === 'login'
                ? 'Use your @niu.edu.in email or ERP ID.'
                : activePage === 'signup'
                ? 'Link your Noida International University ERP ID.'
                : 'Receive a reset link at your @niu.edu.in address.'}
            </AppText>

            {activePage === 'signup' && (
              <>
                <AppText variant="captionMedium" color="secondary" style={styles.inputLabel}>
                  FULL NAME
                </AppText>
                <TextInput
                  style={styles.authInput}
                  value={nameInput}
                  onChangeText={setNameInput}
                  placeholder="e.g. Uttamraj Singh"
                />
                <AppText variant="captionMedium" color="secondary" style={styles.inputLabel}>
                  NIU ERP ID
                </AppText>
                <TextInput
                  style={styles.authInput}
                  value={erpInput}
                  onChangeText={setErpInput}
                  placeholder="e.g. NIU-24-14789"
                />
              </>
            )}

            <AppText variant="captionMedium" color="secondary" style={styles.inputLabel}>
              INSTITUTIONAL EMAIL
            </AppText>
            <TextInput
              style={styles.authInput}
              value={emailInput}
              onChangeText={setEmailInput}
              placeholder="student@niu.edu.in"
              autoCapitalize="none"
            />

            {activePage !== 'forgot' && (
              <>
                <AppText variant="captionMedium" color="secondary" style={styles.inputLabel}>
                  PASSWORD
                </AppText>
                <TextInput
                  style={styles.authInput}
                  value={passwordInput}
                  onChangeText={setPasswordInput}
                  secureTextEntry
                />
              </>
            )}

            <AppButton
              title={
                activePage === 'login'
                  ? 'Sign In to NIU Connect'
                  : activePage === 'signup'
                  ? 'Complete Student Verification'
                  : 'Send Password Reset Link'
              }
              variant="primary"
              fullWidth
              onPress={() => {
                if (activePage === 'forgot') {
                  useUIStore.getState().showToast(`Recovery link sent to ${emailInput}`, 'success');
                } else {
                  router.push('/(tabs)');
                }
              }}
              style={{ marginTop: 8 }}
            />

            <View style={styles.authSwitchRow}>
              {activePage !== 'login' && (
                <Pressable onPress={() => setActivePage('login')}>
                  <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                    Back to Log In
                  </AppText>
                </Pressable>
              )}
              {activePage === 'login' && (
                <>
                  <Pressable onPress={() => setActivePage('forgot')}>
                    <AppText variant="captionMedium" color="secondary">
                      Forgot Password?
                    </AppText>
                  </Pressable>
                  <Pressable onPress={() => setActivePage('signup')}>
                    <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                      Create Account →
                    </AppText>
                  </Pressable>
                </>
              )}
            </View>
          </View>
        </View>
      )}
      </PageTransitionView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  navbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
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
    width: 24,
    height: 24,
    borderRadius: 5,
    backgroundColor: theme.colors.maroon,
    transform: [{ rotate: '45deg' }],
    alignItems: 'center',
    justifyContent: 'center',
  },
  diamondInner: {
    width: 9,
    height: 9,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },
  brandTitle: {
    color: theme.colors.maroon,
    fontSize: 20,
  },
  navLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  navLinkBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radius.full,
  },
  navLinkBtnActive: {
    backgroundColor: theme.colors.maroonLight,
  },
  navLinkText: {
    color: theme.colors.textSecondary,
  },
  navLinkTextActive: {
    color: theme.colors.maroon,
    fontWeight: '700',
  },
  navActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loginBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
  },
  getStartedBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.maroon,
  },
  getStartedText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  dashboardBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.maroonLight,
  },
  dashboardBtnText: {
    color: theme.colors.maroon,
    fontWeight: '700',
  },
  pageContent: {
    maxWidth: 1240,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: theme.spacing.screenPadding,
    paddingVertical: 20,
  },
  heroCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 24,
    overflow: 'hidden',
    position: 'relative',
    gap: 24,
  },
  heroCardWide: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 36,
  },
  diamondBgTop: {
    position: 'absolute',
    top: -60,
    left: -60,
    width: 160,
    height: 160,
    backgroundColor: theme.colors.maroonLight,
    transform: [{ rotate: '45deg' }],
    borderRadius: 24,
    opacity: 0.7,
  },
  diamondBgBottom: {
    position: 'absolute',
    bottom: -70,
    right: -50,
    width: 180,
    height: 180,
    backgroundColor: theme.colors.maroon,
    transform: [{ rotate: '45deg' }],
    borderRadius: 24,
    opacity: 0.12,
  },
  heroLeft: {
    zIndex: 2,
  },
  uniBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radius.full,
    marginBottom: 14,
  },
  miniDiamond: {
    width: 8,
    height: 8,
    backgroundColor: theme.colors.maroon,
    transform: [{ rotate: '45deg' }],
  },
  heroHeading: {
    fontSize: 38,
    lineHeight: 44,
    color: theme.colors.maroon,
  },
  heroSubheading: {
    fontSize: 24,
    lineHeight: 30,
    color: theme.colors.textPrimary,
    marginTop: 4,
    marginBottom: 12,
  },
  heroDescription: {
    lineHeight: 22,
    maxWidth: 520,
    marginBottom: 20,
  },
  heroCtaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  joinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.maroon,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: theme.radius.full,
  },
  joinBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  organizerBtn: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: theme.radius.full,
  },
  heroStatsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: theme.colors.border,
  },
  heroRight: {
    zIndex: 2,
  },
  campusPhotoFrame: {
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: theme.colors.silver,
    backgroundColor: theme.colors.surface,
    height: 310,
    position: 'relative',
  },
  campusPhoto: {
    width: '100%',
    height: '100%',
  },
  campusOverlayBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  featureTilesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 18,
  },
  featureTile: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 16,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  featureTileIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: theme.colors.maroonLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTileLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  sectionHeaderBlock: {
    marginBottom: 18,
  },
  sectionKicker: {
    color: theme.colors.maroon,
    letterSpacing: 1,
    marginBottom: 4,
  },
  grid3Col: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
  },
  detailCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 18,
  },
  authPreviewWrapper: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingVertical: 32,
    alignItems: 'center',
  },
  authCard: {
    maxWidth: 440,
    width: '100%',
    backgroundColor: theme.colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 24,
  },
  inputLabel: {
    fontSize: 10.5,
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  authInput: {
    height: 42,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
    paddingHorizontal: 12,
    fontSize: 13.5,
    color: theme.colors.textPrimary,
    marginBottom: 12,
  },
  authSwitchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
});
