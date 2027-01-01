import React, { useState, useMemo } from 'react';
import { View, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ShieldCheck,
  MessageSquare,
  UserPlus,
  UserCheck,
  GraduationCap,
  BookOpen,
  Share2,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppText } from '../../components/ui/AppText';
import { AppCard } from '../../components/ui/AppCard';
import { AppAvatar } from '../../components/ui/AppAvatar';
import { AppBadge } from '../../components/ui/AppBadge';
import { AppButton } from '../../components/ui/AppButton';
import { Divider } from '../../components/ui/Divider';
import {
  Reveal,
  AnimatedCounter,
  ArchitecturalGridBackdrop,
  ScalePressable,
} from '../../components/motion';
import { MOCK_STUDENTS } from '../../features/explore/services/exploreMockData';
import { useMarketplaceListings } from '../../features/marketplace/hooks/useMarketplace';
import { MarketplaceProductCard } from '../../features/marketplace/components/MarketplaceProductCard';
import { shareContent } from '../../services/share';
import { useUIStore } from '../../store/useUIStore';
import { theme } from '../../theme';

export default function PeerStudentProfileScreen() {
  const router = useRouter();
  const { id, name, role, college } = useLocalSearchParams<{
    id: string;
    name?: string;
    role?: string;
    college?: string;
  }>();

  const { data: allListings = [] } = useMarketplaceListings({});

  const matchedStudent = useMemo(() => {
    const cleanId = (id || '').toLowerCase();
    const cleanName = (name || '').toLowerCase();
    return MOCK_STUDENTS.find(
      (s) =>
        s.id.toLowerCase() === cleanId ||
        s.user.id.toLowerCase() === cleanId ||
        (cleanName && s.user.fullName.toLowerCase() === cleanName)
    );
  }, [id, name]);

  const fullName = matchedStudent?.user.fullName || name || 'NIU Student';
  const courseOrBranch =
    matchedStudent?.user.courseOrBranch || role || 'B.Tech CSE (AI/ML) · 3rd Year';
  const collegeName =
    matchedStudent?.user.collegeName || college || 'Noida International University';
  const gradYear = matchedStudent?.user.graduationYear
    ? `Class of '${matchedStudent.user.graduationYear.slice(-2)}`
    : "Class of '27";
  const bio =
    matchedStudent?.bio ||
    `${fullName} · Verified scholar at Noida International University.`;
  const skills = matchedStudent?.skills || ['AI / ML', 'Campus Research', 'NIU Coding Club'];
  const interests = matchedStudent?.interests || ['Hackathons', 'Open Source', 'Study Groups'];
  const mutualConnections = matchedStudent?.mutualConnections ?? 11;
  const projectsCount = matchedStudent?.projectsCount ?? 2;
  const communitiesCount = matchedStudent?.communitiesCount ?? 3;

  const [isConnected, setIsConnected] = useState(
    matchedStudent?.connectionStatus === 'connected'
  );

  const peerListings = useMemo(() => {
    const lowerName = fullName.toLowerCase();
    return allListings
      .filter(
        (item) =>
          item.sellerId === id ||
          item.seller.fullName.toLowerCase() === lowerName
      )
      .slice(0, 4);
  }, [allListings, id, fullName]);

  const handleShareProfile = async () => {
    await shareContent({
      title: `${fullName} · NIU Connect`,
      message: `Connect with ${fullName} (${courseOrBranch}) on NIU Connect — Noida International University.`,
    });
  };

  return (
    <ScreenContainer scrollable safeTop padded={false} style={styles.container}>
      <AppHeader
        title="Student Dossier"
        serifTitle
        showBack
        onBack={() => router.back()}
        rightAction={
          <Pressable
            onPress={handleShareProfile}
            style={styles.shareIconBtn}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Share student profile"
          >
            <Share2 size={18} color={theme.colors.textPrimary} />
          </Pressable>
        }
      />

      <View style={styles.content}>
        {/* Identity Dossier Card */}
        <Reveal delay={30} distance={10} scaleIn>
        <AppCard
          variant="default"
          padding="lg"
          style={[styles.card, { position: 'relative', overflow: 'hidden' }]}
        >
          <ArchitecturalGridBackdrop opacity={0.04} />
          <View style={styles.topRow}>
            <AppAvatar
              name={fullName}
              size="lg"
              showLiveDot
              borderColor={theme.colors.maroon}
              style={{ backgroundColor: theme.colors.maroon }}
            />
            <View style={styles.identityCol}>
              <View style={styles.nameRow}>
                <AppText variant="h2" serif color="primary" numberOfLines={1}>
                  {fullName}
                </AppText>
                <ShieldCheck size={16} color={theme.colors.olive} />
              </View>
              <AppText variant="bodySmall" color="secondary">
                {courseOrBranch}
              </AppText>
              <View style={styles.badgesRow}>
                <AppBadge label={gradYear} variant="maroon" size="sm" />
                <AppBadge label="Verified NIU" variant="olive" size="sm" dot />
              </View>
            </View>
          </View>

          <View style={styles.collegeRow}>
            <GraduationCap size={14} color={theme.colors.maroon} />
            <AppText variant="captionMedium" color="secondary">
              {collegeName}
            </AppText>
          </View>

          <Divider spacing="sm" />

          <AppText variant="bodySmall" color="primary" style={styles.bioText}>
            {bio}
          </AppText>

          {/* Action Buttons */}
          <View style={styles.actionsRow}>
            <AppButton
              title={isConnected ? 'Connected ✓' : 'Connect'}
              variant={isConnected ? 'secondary' : 'primary'}
              size="sm"
              leadingIcon={
                isConnected ? (
                  <UserCheck size={14} color={theme.colors.maroon} />
                ) : (
                  <UserPlus size={14} color="#FFFFFF" />
                )
              }
              onPress={() => {
                const next = !isConnected;
                setIsConnected(next);
                useUIStore
                  .getState()
                  .showToast(
                    next ? `Connected with ${fullName}` : 'Connection removed',
                    next ? 'success' : 'info'
                  );
              }}
              style={{ flex: 1 }}
            />
            <AppButton
              title="Message"
              variant="outline"
              size="sm"
              leadingIcon={<MessageSquare size={14} color={theme.colors.maroon} />}
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/chats',
                  params: {
                    sellerId: id || 'niu-peer',
                    sellerName: fullName,
                  },
                })
              }
              style={{ flex: 1 }}
            />
          </View>
        </AppCard>
        </Reveal>

        {/* Stats Strip */}
        <Reveal delay={100} distance={10} style={styles.statsRow}>
          <AppCard variant="default" padding="md" style={styles.statBox}>
            <AppText variant="caption" color="secondary">
              MUTUALS
            </AppText>
            <AnimatedCounter
              value={mutualConnections}
              variant="h2"
              style={{ color: theme.colors.maroon }}
            />
          </AppCard>
          <AppCard variant="default" padding="md" style={styles.statBox}>
            <AppText variant="caption" color="secondary">
              PROJECTS
            </AppText>
            <AnimatedCounter
              value={projectsCount}
              variant="h2"
              delay={140}
              style={{ color: theme.colors.olive }}
            />
          </AppCard>
          <AppCard variant="default" padding="md" style={styles.statBox}>
            <AppText variant="caption" color="secondary">
              CLUBS
            </AppText>
            <AnimatedCounter
              value={communitiesCount}
              variant="h2"
              delay={200}
              style={{ color: theme.colors.textPrimary }}
            />
          </AppCard>
        </Reveal>

        {/* Skills & Academic Interests */}
        <Reveal delay={160} distance={10}>
        <AppCard variant="default" padding="md" style={styles.card}>
          <AppText variant="captionMedium" color="secondary" style={styles.sectionKicker}>
            SKILLS & EXPERTISE
          </AppText>
          <View style={styles.chipsWrap}>
            {skills.map((skill) => (
              <View key={skill} style={styles.skillChip}>
                <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                  {skill}
                </AppText>
              </View>
            ))}
          </View>

          <AppText
            variant="captionMedium"
            color="secondary"
            style={[styles.sectionKicker, { marginTop: 14 }]}
          >
            CAMPUS INTERESTS
          </AppText>
          <View style={styles.chipsWrap}>
            {interests.map((interest) => (
              <View key={interest} style={styles.interestChip}>
                <AppText variant="caption" color="secondary">
                  {interest}
                </AppText>
              </View>
            ))}
          </View>
        </AppCard>
        </Reveal>

        {/* Active NIU Communities */}
        <Reveal delay={220} distance={10}>
        <AppCard variant="default" padding="md" style={styles.card}>
          <View style={styles.sectionHeaderRow}>
            <AppText variant="captionMedium" color="secondary" style={styles.sectionKicker}>
              NIU COMMUNITIES ({communitiesCount})
            </AppText>
            <Pressable onPress={() => router.push('/campus/communities')}>
              <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                Explore Clubs →
              </AppText>
            </Pressable>
          </View>
          <View style={styles.chipsWrap}>
            {['NIU Coding Club', 'AI/ML Study Group', 'SET Research Circle'].map((club) => (
              <ScalePressable
                key={club}
                pressedScale={0.95}
                onPress={() => router.push('/campus/communities')}
                contentStyle={styles.interestChip}
              >
                <AppText variant="captionMedium" color="primary">
                  {club}
                </AppText>
              </ScalePressable>
            ))}
          </View>
        </AppCard>
        </Reveal>

        {/* Active NIU Book Exchange Listings by this Peer */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <BookOpen size={15} color={theme.colors.maroon} />
              <AppText variant="captionMedium" color="secondary" style={styles.sectionKicker}>
                BOOK EXCHANGE LISTINGS ({peerListings.length})
              </AppText>
            </View>
            <Pressable onPress={() => router.push('/marketplace')}>
              <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                Browse All →
              </AppText>
            </Pressable>
          </View>

          {peerListings.length === 0 ? (
            <AppCard variant="surface" padding="md">
              <AppText variant="caption" color="secondary">
                No active Book Exchange listings.
              </AppText>
            </AppCard>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12, paddingVertical: 4 }}
            >
              {peerListings.map((item) => (
                <MarketplaceProductCard
                  key={item.id}
                  listing={item}
                  width={158}
                  style={{ marginBottom: 0 }}
                  onPress={() =>
                    router.push({
                      pathname: '/marketplace/[id]',
                      params: { id: item.id },
                    })
                  }
                />
              ))}
            </ScrollView>
          )}
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  shareIconBtn: {
    padding: 6,
  },
  content: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingBottom: theme.spacing.massive,
    gap: theme.spacing.md,
  },
  card: {
    borderRadius: theme.radius.card,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  identityCol: {
    flex: 1,
    gap: 3,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  collegeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  bioText: {
    lineHeight: 20,
    marginBottom: 14,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  sectionKicker: {
    fontSize: 11,
    letterSpacing: 0.7,
    marginBottom: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.maroonLight,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  interestChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  sectionBlock: {
    marginTop: 4,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
});
