import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Modal,
  useWindowDimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Code2,
  Calendar,
  Video,
  Users,
  Briefcase,
  BookOpen,
  MapPin,
  HelpCircle,
  GraduationCap,
  Trophy,
  Clock,
  CheckCircle2,
  Plus,
  ArrowLeft,
  Sparkles,
  UserPlus,
  X,
  Ticket,
} from 'lucide-react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { AppText } from '../../components/ui/AppText';
import { AppAvatar } from '../../components/ui/AppAvatar';
import { AppBadge } from '../../components/ui/AppBadge';
import { AppButton } from '../../components/ui/AppButton';
import {
  NiuCrestMark,
  PageTransitionView,
  Reveal,
  KineticPulseDot,
  HolographicSheen,
  ArchitecturalGridBackdrop,
  AnimatedProgressBar,
} from '../../components/motion';
import { useUIStore } from '../../store/useUIStore';
import { theme } from '../../theme';
import { showAlert } from '../../services/dialog';
import { CampusModuleKey } from '../../features/campus/types';
import { parseCapacityRatio } from '../../features/campus/utils/capacity';
import {
  HACKATHONS,
  TEAMMATES_FINDER,
  WEBINARS,
  EVENTS_LIST,
} from '../../features/campus/data/campusSeedData';

const MODULE_TABS: { id: CampusModuleKey; label: string; icon: any }[] = [
  { id: 'hackathons', label: 'Hackathons', icon: Code2 },
  { id: 'events', label: 'Events & Calendar', icon: Calendar },
  { id: 'webinars', label: 'Webinars', icon: Video },
  { id: 'communities', label: 'Communities', icon: Users },
  { id: 'careers', label: 'Careers', icon: Briefcase },
  { id: 'resources', label: 'Academic Resources', icon: BookOpen },
  { id: 'lost-found', label: 'Lost & Found', icon: MapPin },
  { id: 'college', label: 'My College', icon: GraduationCap },
  { id: 'help', label: 'Help Center', icon: HelpCircle },
];

export default function CampusModuleScreen() {
  const router = useRouter();
  const { module } = useLocalSearchParams<{ module?: string }>();
  const { width } = useWindowDimensions();
  const isWide = width >= 840;

  const initialKey = (MODULE_TABS.find((t) => t.id === module)?.id || 'hackathons') as CampusModuleKey;
  const [activeModule, setActiveModule] = useState<CampusModuleKey>(initialKey);

  useEffect(() => {
    if (module && MODULE_TABS.some((t) => t.id === module)) {
      setActiveModule(module as CampusModuleKey);
    }
  }, [module]);

  // Sub-views state
  const [hackSubTab, setHackSubTab] = useState<'list' | 'details' | 'team' | 'teammates'>('list');
  const [selectedHackId, setSelectedHackId] = useState('hack-1');
  const [registeredIds, setRegisteredIds] = useState<string[]>(['hack-1']);
  const [invitedTeammateIds, setInvitedTeammateIds] = useState<string[]>([]);
  const [teamName, setTeamName] = useState('NIU Neural Mavericks');
  const [teammateRoleFilter, setTeammateRoleFilter] = useState<'All' | 'AI/ML' | 'Frontend' | 'Backend' | 'IoT'>('All');
  const [teammatesBoard, setTeammatesBoard] = useState(TEAMMATES_FINDER);
  const [showRoleReqForm, setShowRoleReqForm] = useState(false);
  const [roleReqSkills, setRoleReqSkills] = useState('');
  const [roleReqNote, setRoleReqNote] = useState('');
  const [selectedEventDate, setSelectedEventDate] = useState<'All' | '10 Dec' | '20 Dec' | '27 Dec'>('All');
  const [activePassEvent, setActivePassEvent] = useState<(typeof EVENTS_LIST)[number] | null>(null);
  const [activeWebinarQaId, setActiveWebinarQaId] = useState<string | null>(null);
  const [webinarQuestionText, setWebinarQuestionText] = useState('');
  const [webinarQuestions, setWebinarQuestions] = useState<Record<string, string[]>>({
    'web-1': ['How do you evaluate hallucination rates in campus RAG agents?'],
  });
  const [appliedJobRoles, setAppliedJobRoles] = useState<string[]>([]);
  const [resourceFilter, setResourceFilter] = useState<'All' | 'PYQs' | 'Slides' | 'AI/ML' | 'Saved'>('All');
  const [savedResourceTitles, setSavedResourceTitles] = useState<string[]>([
    'CSE (AI/ML) 5th Sem – Complete PYQ & Solved Papers Archive',
  ]);
  const [claimedLostFoundIds, setClaimedLostFoundIds] = useState<string[]>([]);

  // Communities create state
  const [commSubTab, setCommSubTab] = useState<'list' | 'create'>('list');
  const [commSearch, setCommSearch] = useState('');
  const [newCommName, setNewCommName] = useState('');
  const [newCommDesc, setNewCommDesc] = useState('');
  const [joinedCommIds, setJoinedCommIds] = useState<string[]>(['NIU Coding Club', 'AI/ML Study Group']);

  // Lost & Found interactive state
  const [lostFoundItems, setLostFoundItems] = useState([
    { id: 'lf-1', item: 'Found: Apple AirPods Pro Case (White)', loc: 'Deposited at SET Block B Reception · 2h ago', status: 'Found' as 'Found' | 'Lost' },
    { id: 'lf-2', item: 'Lost: NIU Student ID Card (ERP: NIU-24-14890)', loc: 'Last seen near Central Library 2nd Floor · 5h ago', status: 'Lost' as 'Found' | 'Lost' },
    { id: 'lf-3', item: 'Found: Casio FX-991EX Scientific Calculator', loc: 'Seminar Hall A Front Desk · Yesterday', status: 'Found' as 'Found' | 'Lost' },
  ]);
  const [showLostFoundForm, setShowLostFoundForm] = useState(false);
  const [lfType, setLfType] = useState<'Lost' | 'Found'>('Lost');
  const [lfTitle, setLfTitle] = useState('');
  const [lfLoc, setLfLoc] = useState('');
  const [modulesHydrated, setModulesHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('niuconnect.campusModules.v1')
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.registeredIds)) setRegisteredIds(parsed.registeredIds);
        if (Array.isArray(parsed.invitedTeammateIds)) setInvitedTeammateIds(parsed.invitedTeammateIds);
        if (typeof parsed.teamName === 'string') setTeamName(parsed.teamName);
        if (Array.isArray(parsed.joinedCommIds)) setJoinedCommIds(parsed.joinedCommIds);
        if (Array.isArray(parsed.lostFoundItems)) setLostFoundItems(parsed.lostFoundItems);
        if (Array.isArray(parsed.appliedJobRoles)) setAppliedJobRoles(parsed.appliedJobRoles);
        if (Array.isArray(parsed.savedResourceTitles)) setSavedResourceTitles(parsed.savedResourceTitles);
        if (Array.isArray(parsed.claimedLostFoundIds)) setClaimedLostFoundIds(parsed.claimedLostFoundIds);
      })
      .catch(() => {})
      .finally(() => setModulesHydrated(true));
  }, []);

  useEffect(() => {
    if (!modulesHydrated) return;
    AsyncStorage.setItem(
      'niuconnect.campusModules.v1',
      JSON.stringify({
        registeredIds,
        invitedTeammateIds,
        teamName,
        joinedCommIds,
        lostFoundItems,
        appliedJobRoles,
        savedResourceTitles,
        claimedLostFoundIds,
      })
    ).catch(() => {});
  }, [
    modulesHydrated,
    registeredIds,
    invitedTeammateIds,
    teamName,
    joinedCommIds,
    lostFoundItems,
    appliedJobRoles,
    savedResourceTitles,
    claimedLostFoundIds,
  ]);

  const selectedHackathon = HACKATHONS.find((h) => h.id === selectedHackId) || HACKATHONS[0];

  const toggleRegister = (id: string, title: string) => {
    if (registeredIds.includes(id)) {
      setRegisteredIds(registeredIds.filter((item) => item !== id));
      useUIStore.getState().showToast(`Registration cancelled for ${title}`, 'info');
    } else {
      setRegisteredIds([...registeredIds, id]);
      useUIStore.getState().showToast(`Registered for ${title} · Pass ready`, 'success');
    }
  };

  return (
    <ScreenContainer scrollable safeTop padded={false} style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.topLeft}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backBtn}
            hitSlop={8}
          >
            <ArrowLeft size={19} color={theme.colors.textPrimary} />
          </Pressable>
          <NiuCrestMark size={26} />
          <View>
            <AppText variant="h3" serif style={{ color: theme.colors.maroon }}>
              NIU Connect
            </AppText>
            <AppText variant="caption" color="secondary">
              Noida International University · Campus Hub
            </AppText>
          </View>
        </View>

        <View style={styles.topActions}>
          <Pressable
            onPress={() => router.push('/(tabs)')}
            style={styles.topPill}
          >
            <AppText variant="captionMedium" color="primary">
              Dashboard
            </AppText>
          </Pressable>
          <Pressable
            onPress={() => router.push('/admin')}
            style={[styles.topPill, { backgroundColor: theme.colors.maroon }]}
          >
            <AppText variant="captionMedium" style={{ color: '#FFFFFF' }}>
              Admin Portal
            </AppText>
          </Pressable>
        </View>
      </View>

      {/* Module Switcher Strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.moduleTabsRow}
      >
        {MODULE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeModule === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => setActiveModule(tab.id)}
              style={[styles.moduleChip, isSelected && styles.moduleChipActive]}
            >
              <Icon
                size={14}
                color={isSelected ? '#FFFFFF' : theme.colors.textSecondary}
              />
              <AppText
                variant="captionMedium"
                style={isSelected ? styles.moduleChipTextActive : styles.moduleChipText}
              >
                {tab.label}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      <PageTransitionView transitionKey={activeModule} style={styles.body}>
        {/* ================= 1. HACKATHONS (LISTINGS, DETAILS, TEAM, FIND TEAMMATES) ================= */}
        {activeModule === 'hackathons' && (
          <View>
            <View style={styles.subTabsBar}>
              {(
                [
                  { id: 'list', label: 'Hackathon Listings' },
                  { id: 'details', label: 'Hackathon Details' },
                  { id: 'team', label: 'Team Management' },
                  { id: 'teammates', label: 'Find Teammates' },
                ] as const
              ).map((st) => (
                <Pressable
                  key={st.id}
                  onPress={() => setHackSubTab(st.id)}
                  style={[styles.subTabBtn, hackSubTab === st.id && styles.subTabBtnActive]}
                >
                  <AppText
                    variant="captionMedium"
                    style={hackSubTab === st.id ? styles.subTabTextActive : styles.subTabText}
                  >
                    {st.label}
                  </AppText>
                </Pressable>
              ))}
            </View>

            <PageTransitionView transitionKey={hackSubTab}>
            {hackSubTab === 'list' && (
              <View style={styles.cardsStack}>
                {HACKATHONS.map((h, idx) => {
                  const isReg = registeredIds.includes(h.id);
                  return (
                    <Reveal key={h.id} index={idx} distance={10} style={styles.featureCard}>
                      <View style={styles.cardTopRow}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <KineticPulseDot size={6} color={theme.colors.maroon} />
                          <AppBadge label={h.status} variant="maroon" size="sm" />
                        </View>
                        <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                          {h.prize}
                        </AppText>
                      </View>
                      <AppText variant="h2" serif color="primary" style={{ marginTop: 6 }}>
                        {h.title}
                      </AppText>
                      <AppText variant="caption" color="secondary" style={{ marginTop: 2 }}>
                        {h.date} · {h.venue}
                      </AppText>
                      <AppText variant="bodySmall" color="secondary" style={{ marginVertical: 10 }}>
                        {h.description}
                      </AppText>
                      <View style={styles.tagsWrap}>
                        {h.tracks.map((tr) => (
                          <View key={tr} style={styles.tagPill}>
                            <AppText variant="caption" color="primary">
                              {tr}
                            </AppText>
                          </View>
                        ))}
                      </View>
                      <View style={styles.capacityBlock}>
                        <View style={styles.capacityHeader}>
                          <AppText variant="caption" color="secondary">
                            Seats filled · {h.registered} · {h.teamSize}
                          </AppText>
                          <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                            {parseCapacityRatio(h.registered).percent}%
                          </AppText>
                        </View>
                        <AnimatedProgressBar
                          percent={parseCapacityRatio(h.registered).percent}
                          height={4.5}
                          delay={90 + idx * 50}
                        />
                      </View>
                      <View style={styles.cardFooterRow}>
                        <AppText variant="caption" color="muted">
                          Verified ERP Registration
                        </AppText>
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                          <AppButton
                            title="Details"
                            variant="outline"
                            size="sm"
                            onPress={() => {
                              setSelectedHackId(h.id);
                              setHackSubTab('details');
                            }}
                          />
                          <AppButton
                            title={isReg ? 'Registered ✓' : 'Register Now'}
                            variant={isReg ? 'secondary' : 'primary'}
                            size="sm"
                            onPress={() => toggleRegister(h.id, h.title)}
                          />
                        </View>
                      </View>
                    </Reveal>
                  );
                })}
              </View>
            )}

            {hackSubTab === 'details' && (
              <View style={styles.featureCard}>
                <View style={[styles.heroBannerMaroon, { position: 'relative', overflow: 'hidden' }]}>
                  <ArchitecturalGridBackdrop stroke="#FFFFFF" opacity={0.14} />
                  <HolographicSheen tint="rgba(255, 255, 255, 0.16)" />
                  <AppBadge label={selectedHackathon.status} variant="neutral" size="sm" />
                  <AppText variant="h1" serif style={{ color: '#FFFFFF', marginTop: 8 }}>
                    {selectedHackathon.title}
                  </AppText>
                  <AppText variant="bodySmall" style={{ color: 'rgba(255,255,255,0.86)', marginTop: 4 }}>
                    {selectedHackathon.date} · {selectedHackathon.venue}
                  </AppText>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 }}>
                    <Trophy size={16} color="#FFFFFF" />
                    <AppText variant="h3" serif style={{ color: '#FFFFFF' }}>
                      {selectedHackathon.prize}
                    </AppText>
                  </View>
                </View>

                <AppText variant="body" color="primary" style={{ marginVertical: 12, lineHeight: 22 }}>
                  {selectedHackathon.description}
                </AppText>

                <AppText variant="captionMedium" color="secondary" style={{ marginBottom: 8 }}>
                  PROBLEM STATEMENT TRACKS
                </AppText>
                <View style={styles.tagsWrap}>
                  {selectedHackathon.tracks.map((tr) => (
                    <View key={tr} style={styles.tagPill}>
                      <AppText variant="captionMedium" color="primary">
                        {tr}
                      </AppText>
                    </View>
                  ))}
                </View>

                <View style={[styles.cardFooterRow, { marginTop: 18 }]}>
                  <AppButton
                    title="Manage My Team"
                    variant="outline"
                    size="sm"
                    onPress={() => setHackSubTab('team')}
                  />
                  <AppButton
                    title={
                      registeredIds.includes(selectedHackathon.id)
                        ? 'Registered ✓'
                        : 'Confirm Team Registration'
                    }
                    variant="primary"
                    size="sm"
                    onPress={() => toggleRegister(selectedHackathon.id, selectedHackathon.title)}
                  />
                </View>
              </View>
            )}

            {hackSubTab === 'team' && (
              <View style={styles.featureCard}>
                <AppText variant="h2" serif color="primary">
                  Team Management — {selectedHackathon.title}
                </AppText>
                <AppText variant="caption" color="secondary" style={{ marginBottom: 14 }}>
                  Configure your squad roles and invite verified NIU peers.
                </AppText>

                <AppText variant="captionMedium" color="secondary" style={{ marginBottom: 4 }}>
                  TEAM NAME
                </AppText>
                <TextInput
                  style={styles.input}
                  value={teamName}
                  onChangeText={setTeamName}
                />

                <AppText variant="captionMedium" color="secondary" style={{ marginTop: 8, marginBottom: 8 }}>
                  ACTIVE SQUAD MEMBERS ({Math.min(4, 3 + invitedTeammateIds.length)} / 4)
                </AppText>
                {[
                  { id: 'base-1', name: 'Uttamraj Singh (Lead)', role: 'AI/ML & Architecture · CSE 3rd Yr', badge: 'Confirmed', removable: false },
                  { id: 'base-2', name: 'Priya Sharma', role: 'LLM & Backend · CSE 3rd Yr', badge: 'Confirmed', removable: false },
                  { id: 'base-3', name: 'Rohan Verma', role: 'Full-Stack & UI · IT 2nd Yr', badge: 'Confirmed', removable: false },
                  ...teammatesBoard
                    .filter((tm) => invitedTeammateIds.includes(tm.id))
                    .map((tm) => ({
                      id: tm.id,
                      name: tm.name,
                      role: `${tm.skills.slice(0, 2).join(' · ')} · ${tm.branch}`,
                      badge: 'Invited',
                      removable: true,
                    })),
                ].map((m) => (
                  <View key={m.id} style={styles.memberRow}>
                    <AppAvatar name={m.name} size="sm" style={{ backgroundColor: theme.colors.maroon }} />
                    <View style={{ flex: 1 }}>
                      <AppText variant="bodySmallMedium" color="primary">
                        {m.name}
                      </AppText>
                      <AppText variant="caption" color="secondary">
                        {m.role}
                      </AppText>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <AppBadge
                        label={m.badge}
                        variant={m.removable ? 'maroon' : 'olive'}
                        size="sm"
                      />
                      {m.removable && (
                        <Pressable
                          onPress={() =>
                            setInvitedTeammateIds(invitedTeammateIds.filter((id) => id !== m.id))
                          }
                          hitSlop={6}
                        >
                          <AppText variant="caption" color="muted">
                            Cancel
                          </AppText>
                        </Pressable>
                      )}
                    </View>
                  </View>
                ))}

                <View style={{ marginTop: 14, flexDirection: 'row', gap: 10 }}>
                  <AppButton
                    title={invitedTeammateIds.length > 0 ? 'Browse More Teammates' : 'Find 4th Teammate'}
                    variant="primary"
                    size="sm"
                    onPress={() => setHackSubTab('teammates')}
                  />
                </View>
              </View>
            )}

            {hackSubTab === 'teammates' && (
              <View style={styles.cardsStack}>
                <View style={styles.featureCard}>
                  <View style={styles.cardTopRow}>
                    <View style={{ flex: 1 }}>
                      <AppText variant="bodySmallMedium" color="primary">
                        Filter by Skill Role
                      </AppText>
                      <AppText variant="caption" color="secondary">
                        Find verified NIU peers open for {selectedHackathon.title}
                      </AppText>
                    </View>
                    <AppButton
                      title={showRoleReqForm ? 'Close Form' : '+ Post Request'}
                      variant="outline"
                      size="sm"
                      onPress={() => setShowRoleReqForm((prev) => !prev)}
                    />
                  </View>

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 8, marginTop: 10 }}
                  >
                    {(['All', 'AI/ML', 'Frontend', 'Backend', 'IoT'] as const).map((role) => {
                      const active = teammateRoleFilter === role;
                      return (
                        <Pressable
                          key={role}
                          onPress={() => setTeammateRoleFilter(role)}
                          style={[styles.subTabChip, active && styles.subTabChipActive]}
                        >
                          <AppText
                            variant="captionMedium"
                            style={{ color: active ? '#FFFFFF' : theme.colors.textSecondary }}
                          >
                            {role}
                          </AppText>
                        </Pressable>
                      );
                    })}
                  </ScrollView>

                  {showRoleReqForm && (
                    <View style={{ marginTop: 12, gap: 8 }}>
                      <TextInput
                        style={styles.input}
                        placeholder="Your skills (comma-separated, e.g. React Native, UI/UX)"
                        placeholderTextColor={theme.colors.textMuted}
                        value={roleReqSkills}
                        onChangeText={setRoleReqSkills}
                      />
                      <TextInput
                        style={styles.input}
                        placeholder="What role or track are you looking for?"
                        placeholderTextColor={theme.colors.textMuted}
                        value={roleReqNote}
                        onChangeText={setRoleReqNote}
                      />
                      <AppButton
                        title="Publish Teammate Card"
                        variant="primary"
                        size="sm"
                        onPress={() => {
                          if (!roleReqNote.trim()) {
                            showAlert('Add Details', 'Describe the track or teammate role you are looking for.');
                            return;
                          }
                          const parsedSkills = roleReqSkills
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean);
                          setTeammatesBoard([
                            {
                              id: `tm-${Date.now()}`,
                              name: 'Uttamraj Singh',
                              branch: '3rd Year • CSE (AI/ML) • NIU-24-14789',
                              skills: parsedSkills.length > 0 ? parsedSkills : ['AI/ML', 'React Native'],
                              lookingFor: roleReqNote.trim(),
                            },
                            ...teammatesBoard,
                          ]);
                          setRoleReqSkills('');
                          setRoleReqNote('');
                          setShowRoleReqForm(false);
                          showAlert('Published', 'Your teammate request is now live on the NIU Hackathon board.');
                        }}
                      />
                    </View>
                  )}
                </View>

                {teammatesBoard
                  .filter((tm) => {
                    if (teammateRoleFilter === 'All') return true;
                    const haystack = `${tm.skills.join(' ')} ${tm.lookingFor}`.toLowerCase();
                    if (teammateRoleFilter === 'AI/ML') {
                      return haystack.includes('ai') || haystack.includes('ml') || haystack.includes('pytorch') || haystack.includes('llm');
                    }
                    if (teammateRoleFilter === 'Frontend') {
                      return haystack.includes('react') || haystack.includes('frontend') || haystack.includes('ui');
                    }
                    if (teammateRoleFilter === 'Backend') {
                      return haystack.includes('fastapi') || haystack.includes('python') || haystack.includes('docker') || haystack.includes('cloud');
                    }
                    return haystack.includes('iot') || haystack.includes('esp32') || haystack.includes('embedded');
                  })
                  .map((tm) => {
                  const isInvited = invitedTeammateIds.includes(tm.id);
                  return (
                    <View key={tm.id} style={styles.featureCard}>
                      <View style={styles.memberRow}>
                        <Pressable
                          onPress={() =>
                            router.push({
                              pathname: '/student/[id]',
                              params: {
                                id: tm.id,
                                name: tm.name,
                                role: tm.branch,
                                college: 'Noida International University',
                              },
                            })
                          }
                          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}
                          accessibilityRole="button"
                          accessibilityLabel={`View ${tm.name}'s profile`}
                        >
                          <AppAvatar name={tm.name} size="md" style={{ backgroundColor: theme.colors.maroon }} />
                          <View style={{ flex: 1 }}>
                            <AppText variant="bodyMedium" color="primary">
                              {tm.name}
                            </AppText>
                            <AppText variant="caption" color="secondary">
                              {tm.branch}
                            </AppText>
                          </View>
                        </Pressable>
                        <AppButton
                          title={isInvited ? 'Invite Sent ✓' : 'Invite to Team'}
                          variant={isInvited ? 'secondary' : 'primary'}
                          size="sm"
                          onPress={() => {
                            if (!isInvited) {
                              setInvitedTeammateIds([...invitedTeammateIds, tm.id]);
                              showAlert('Teammate Invited', `Sent a team invite to ${tm.name} for ${teamName}.`);
                            }
                          }}
                        />
                      </View>
                      <AppText variant="bodySmall" color="primary" style={{ marginVertical: 8 }}>
                        {tm.lookingFor}
                      </AppText>
                      <View style={styles.tagsWrap}>
                        {tm.skills.map((s) => (
                          <View key={s} style={styles.tagPill}>
                            <AppText variant="caption" color="primary">
                              {s}
                            </AppText>
                          </View>
                        ))}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
            </PageTransitionView>
          </View>
        )}

        {/* ================= 2. EVENTS CALENDAR & SESSION SCHEDULE ================= */}
        {activeModule === 'events' && (
          <View style={styles.cardsStack}>
            {/* Interactive Events Calendar Date Strip */}
            <View style={styles.featureCard}>
              <View style={styles.cardTopRow}>
                <AppText variant="bodySmallMedium" color="primary">
                  December 2025 Campus Calendar
                </AppText>
                <AppText variant="caption" color="secondary">
                  {selectedEventDate === 'All' ? `${EVENTS_LIST.length} upcoming` : selectedEventDate}
                </AppText>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, marginTop: 10 }}
              >
                {(
                  [
                    { id: 'All', day: 'ALL', num: 'Dec' },
                    { id: '10 Dec', day: 'WED', num: '10' },
                    { id: '20 Dec', day: 'SAT', num: '20' },
                    { id: '27 Dec', day: 'SAT', num: '27' },
                  ] as const
                ).map((d) => {
                  const active = selectedEventDate === d.id;
                  return (
                    <Pressable
                      key={d.id}
                      onPress={() => setSelectedEventDate(d.id)}
                      style={[styles.calendarDateTile, active && styles.calendarDateTileActive]}
                    >
                      <AppText
                        variant="caption"
                        style={{
                          fontSize: 10,
                          color: active ? '#E8E8EC' : theme.colors.textMuted,
                        }}
                      >
                        {d.day}
                      </AppText>
                      <AppText
                        variant="bodySmallMedium"
                        style={{ color: active ? '#FFFFFF' : theme.colors.textPrimary }}
                      >
                        {d.num}
                      </AppText>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {EVENTS_LIST.filter(
              (ev) => selectedEventDate === 'All' || ev.date.includes(selectedEventDate)
            ).map((ev, idx) => {
              const isReg = registeredIds.includes(ev.id);
              return (
                <Reveal key={ev.id} index={idx} distance={10} style={styles.featureCard}>
                  <View style={styles.cardTopRow}>
                    <AppBadge label={ev.status} variant="olive" size="sm" />
                    <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                      {ev.registered} Registered
                    </AppText>
                  </View>
                  <AppText variant="h2" serif color="primary" style={{ marginTop: 6 }}>
                    {ev.title}
                  </AppText>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4, marginBottom: 10, flexWrap: 'wrap' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Calendar size={12} color={theme.colors.maroon} />
                      <AppText variant="caption" color="secondary">
                        {ev.date}
                      </AppText>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <MapPin size={12} color={theme.colors.maroon} />
                      <AppText variant="caption" color="secondary">
                        {ev.venue}
                      </AppText>
                    </View>
                  </View>

                  <AppText variant="captionMedium" color="secondary" style={{ marginBottom: 6 }}>
                    SESSION SCHEDULE
                  </AppText>
                  {ev.schedule.map((slot) => (
                    <View key={slot.time} style={styles.scheduleSlot}>
                      <AppText variant="captionMedium" style={{ color: theme.colors.maroon, width: 74 }}>
                        {slot.time}
                      </AppText>
                      <AppText variant="bodySmall" color="primary" style={{ flex: 1 }}>
                        {slot.topic}
                      </AppText>
                    </View>
                  ))}

                  <View style={styles.capacityBlock}>
                    <View style={styles.capacityHeader}>
                      <AppText variant="caption" color="secondary">
                        Venue capacity · {ev.registered}
                      </AppText>
                      <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                        {parseCapacityRatio(ev.registered).percent}%
                      </AppText>
                    </View>
                    <AnimatedProgressBar
                      percent={parseCapacityRatio(ev.registered).percent}
                      height={4.5}
                      delay={80 + idx * 50}
                    />
                  </View>

                  <View style={[styles.cardFooterRow, { marginTop: 12 }]}>
                    <AppText variant="caption" color="secondary">
                      Verified NIU Student Pass Included
                    </AppText>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      {isReg && (
                        <AppButton
                          title="View Pass"
                          variant="outline"
                          size="sm"
                          onPress={() => setActivePassEvent(ev)}
                        />
                      )}
                      <AppButton
                        title={isReg ? 'RSVP Confirmed ✓' : 'RSVP for Event'}
                        variant={isReg ? 'secondary' : 'primary'}
                        size="sm"
                        onPress={() => toggleRegister(ev.id, ev.title)}
                      />
                    </View>
                  </View>
                </Reveal>
              );
            })}
          </View>
        )}

        {/* ================= 3. WEBINARS & SPEAKER CARDS ================= */}
        {activeModule === 'webinars' && (
          <View style={styles.cardsStack}>
            {WEBINARS.map((w, idx) => {
              const isReg = registeredIds.includes(w.id);
              return (
                <Reveal key={w.id} index={idx} distance={10} style={styles.featureCard}>
                  <View style={styles.cardTopRow}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <KineticPulseDot size={6} color={theme.colors.maroon} />
                      <AppBadge label={w.status} variant="maroon" size="sm" />
                    </View>
                    <AppText variant="caption" color="secondary">
                      {w.registered} Registered
                    </AppText>
                  </View>
                  <AppText variant="h2" serif color="primary" style={{ marginTop: 6 }}>
                    {w.title}
                  </AppText>
                  <View style={[styles.memberRow, { marginVertical: 10 }]}>
                    <AppAvatar name={w.speaker} size="sm" style={{ backgroundColor: theme.colors.maroon }} />
                    <View style={{ flex: 1 }}>
                      <AppText variant="bodySmallMedium" color="primary">
                        Speaker: {w.speaker}
                      </AppText>
                      <AppText variant="caption" color="secondary">
                        {w.role} · {w.date}
                      </AppText>
                    </View>
                  </View>
                  <View style={styles.tagsWrap}>
                    {w.topics.map((t) => (
                      <View key={t} style={styles.tagPill}>
                        <AppText variant="caption" color="primary">
                          {t}
                        </AppText>
                      </View>
                    ))}
                  </View>
                  <View style={styles.capacityBlock}>
                    <View style={styles.capacityHeader}>
                      <AppText variant="caption" color="secondary">
                        Live seats · {w.registered}
                      </AppText>
                      <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                        {parseCapacityRatio(w.registered).percent}%
                      </AppText>
                    </View>
                    <AnimatedProgressBar
                      percent={parseCapacityRatio(w.registered).percent}
                      height={4.5}
                      delay={80 + idx * 50}
                    />
                  </View>
                  <View style={[styles.cardFooterRow, { marginTop: 12 }]}>
                    <AppText variant="caption" color="secondary">
                      Includes e-Certificate · {(webinarQuestions[w.id] || []).length} Q&A
                    </AppText>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <AppButton
                        title={activeWebinarQaId === w.id ? 'Close Q&A' : 'Ask Speaker'}
                        variant="outline"
                        size="sm"
                        onPress={() => {
                          setActiveWebinarQaId((prev) => (prev === w.id ? null : w.id));
                          setWebinarQuestionText('');
                        }}
                      />
                      <AppButton
                        title={isReg ? 'Seat Reserved ✓' : 'Register for Webinar'}
                        variant={isReg ? 'secondary' : 'primary'}
                        size="sm"
                        onPress={() => toggleRegister(w.id, w.title)}
                      />
                    </View>
                  </View>

                  {activeWebinarQaId === w.id && (
                    <Reveal distance={6} duration={220} style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: theme.colors.borderSubtle, gap: 8 }}>
                      <AppText variant="captionMedium" color="secondary">
                        PRE-SESSION QUESTIONS FOR {w.speaker.toUpperCase()}
                      </AppText>
                      {(webinarQuestions[w.id] || []).map((q, idx) => (
                        <View key={idx} style={styles.scheduleSlot}>
                          <AppText variant="caption" color="primary" style={{ flex: 1 }}>
                            • {q}
                          </AppText>
                        </View>
                      ))}
                      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 4 }}>
                        <TextInput
                          style={[styles.input, { flex: 1, marginBottom: 0 }]}
                          placeholder="Submit a question for the speaker..."
                          placeholderTextColor={theme.colors.textMuted}
                          value={webinarQuestionText}
                          onChangeText={setWebinarQuestionText}
                        />
                        <AppButton
                          title="Submit"
                          variant="primary"
                          size="sm"
                          onPress={() => {
                            const trimmed = webinarQuestionText.trim();
                            if (!trimmed) return;
                            setWebinarQuestions((prev) => ({
                              ...prev,
                              [w.id]: [trimmed, ...(prev[w.id] || [])],
                            }));
                            setWebinarQuestionText('');
                          }}
                        />
                      </View>
                    </Reveal>
                  )}
                </Reveal>
              );
            })}
          </View>
        )}

        {/* ================= 4. COMMUNITIES & CREATE COMMUNITY ================= */}
        {activeModule === 'communities' && (
          <View>
            <View style={styles.subTabsBar}>
              <Pressable
                onPress={() => setCommSubTab('list')}
                style={[styles.subTabBtn, commSubTab === 'list' && styles.subTabBtnActive]}
              >
                <AppText
                  variant="captionMedium"
                  style={commSubTab === 'list' ? styles.subTabTextActive : styles.subTabText}
                >
                  All NIU Communities (128)
                </AppText>
              </Pressable>
              <Pressable
                onPress={() => setCommSubTab('create')}
                style={[styles.subTabBtn, commSubTab === 'create' && styles.subTabBtnActive]}
              >
                <AppText
                  variant="captionMedium"
                  style={commSubTab === 'create' ? styles.subTabTextActive : styles.subTabText}
                >
                  + Create Community
                </AppText>
              </Pressable>
            </View>

            {commSubTab === 'list' ? (
              <View style={styles.cardsStack}>
                <TextInput
                  style={[styles.input, { marginBottom: 4, backgroundColor: '#FFFFFF' }]}
                  placeholder="Search NIU clubs, societies, or study groups..."
                  placeholderTextColor={theme.colors.textMuted}
                  value={commSearch}
                  onChangeText={setCommSearch}
                />
                {[
                  { name: 'NIU Coding Club', members: '1,242', posts: '3,890', desc: 'Competitive coding, hackathons, and open-source development at NIU.' },
                  { name: 'AI/ML Study Group', members: '846', posts: '2,114', desc: 'Deep learning reading group, LLM fine-tuning sprints, and research papers.' },
                  { name: 'Cricket @ NIU', members: '642', posts: '1,376', desc: 'Official university cricket squad updates, trials, and inter-school fixtures.' },
                  { name: 'Books & Resources', members: '510', posts: '980', desc: 'Semester book exchange, handwritten notes, and exam preparation circles.' },
                  { name: 'Design & Creative', members: '398', posts: '601', desc: 'UI/UX design critiques, Figma workshops, and campus photography.' },
                ]
                  .filter((c) => {
                    const q = commSearch.trim().toLowerCase();
                    if (!q) return true;
                    return c.name.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q);
                  })
                  .map((c) => {
                  const isJoined = joinedCommIds.includes(c.name);
                  return (
                    <View key={c.name} style={styles.featureCard}>
                      <View style={styles.memberRow}>
                        <AppAvatar name={c.name} size="md" style={{ backgroundColor: theme.colors.maroon }} />
                        <View style={{ flex: 1 }}>
                          <AppText variant="h3" serif color="primary">
                            {c.name}
                          </AppText>
                          <AppText variant="caption" color="secondary">
                            {c.members} members · {c.posts} posts
                          </AppText>
                        </View>
                        <AppButton
                          title={isJoined ? 'Joined ✓' : 'Join'}
                          variant={isJoined ? 'secondary' : 'primary'}
                          size="sm"
                          onPress={() => {
                            if (isJoined) {
                              setJoinedCommIds(joinedCommIds.filter((n) => n !== c.name));
                            } else {
                              setJoinedCommIds([...joinedCommIds, c.name]);
                            }
                          }}
                        />
                      </View>
                      <AppText variant="bodySmall" color="secondary" style={{ marginTop: 8 }}>
                        {c.desc}
                      </AppText>
                    </View>
                  );
                })}
              </View>
            ) : (
              <View style={styles.featureCard}>
                <AppText variant="h2" serif color="primary" style={{ marginBottom: 4 }}>
                  Launch a New NIU Student Community
                </AppText>
                <AppText variant="caption" color="secondary" style={{ marginBottom: 14 }}>
                  New societies are reviewed by the Student Council & Dean of Student Welfare.
                </AppText>
                <AppText variant="captionMedium" color="secondary" style={{ marginBottom: 4 }}>
                  COMMUNITY NAME
                </AppText>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. NIU Quantum Computing Circle"
                  value={newCommName}
                  onChangeText={setNewCommName}
                />
                <AppText variant="captionMedium" color="secondary" style={{ marginBottom: 4 }}>
                  MISSION & WEEKLY SCHEDULE
                </AppText>
                <TextInput
                  style={[styles.input, { height: 80, textAlignVertical: 'top', paddingTop: 10 }]}
                  placeholder="Describe your club activities and meeting timings..."
                  multiline
                  value={newCommDesc}
                  onChangeText={setNewCommDesc}
                />
                <AppButton
                  title="Submit Community Proposal"
                  variant="primary"
                  onPress={() => {
                    if (!newCommName.trim()) {
                      showAlert('Missing Name', 'Please enter a community name.');
                      return;
                    }
                    setJoinedCommIds([...joinedCommIds, newCommName.trim()]);
                    setNewCommName('');
                    setNewCommDesc('');
                    setCommSubTab('list');
                    showAlert('Community Created', 'Your community has been published to NIU Connect.');
                  }}
                />
              </View>
            )}
          </View>
        )}

        {/* ================= 5. CAREER OPPORTUNITIES ================= */}
        {activeModule === 'careers' && (
          <View style={styles.cardsStack}>
            {[
              {
                role: 'Software Engineering Intern (AI / Full-Stack)',
                company: 'Microsoft India (R&D) · via NIU Placement Cell',
                stipend: '₹80,000 / month',
                deadline: 'Apply by 18 Dec 2025',
              },
              {
                role: 'Machine Learning Research Fellow',
                company: 'NIU Center for Applied AI & Robotics',
                stipend: '₹25,000 / month Grant',
                deadline: 'Apply by 22 Dec 2025',
              },
              {
                role: 'Product Design & Frontend Intern',
                company: 'Razorpay · NCR Campus Drive',
                stipend: '₹55,000 / month',
                deadline: 'Apply by 28 Dec 2025',
              },
            ].map((job) => {
              const hasApplied = appliedJobRoles.includes(job.role);
              return (
              <View key={job.role} style={styles.featureCard}>
                <View style={styles.cardTopRow}>
                  <AppText variant="h3" serif color="primary" style={{ flex: 1 }}>
                    {job.role}
                  </AppText>
                  {hasApplied && (
                    <AppBadge label="Under Review" variant="olive" size="sm" />
                  )}
                </View>
                <AppText variant="bodySmall" color="secondary" style={{ marginTop: 2 }}>
                  {job.company}
                </AppText>
                <View style={[styles.cardFooterRow, { marginTop: 12 }]}>
                  <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                    {job.stipend} · {job.deadline}
                  </AppText>
                  <AppButton
                    title={hasApplied ? 'Applied ✓' : 'Apply with ERP Profile'}
                    variant={hasApplied ? 'secondary' : 'primary'}
                    size="sm"
                    onPress={() => {
                      if (hasApplied) return;
                      setAppliedJobRoles([...appliedJobRoles, job.role]);
                      showAlert(
                        'Application Submitted',
                        `Your verified NIU ERP profile has been submitted for ${job.role}.`
                      );
                    }}
                  />
                </View>
              </View>
              );
            })}
          </View>
        )}

        {/* ================= 6. ACADEMIC RESOURCES ================= */}
        {activeModule === 'resources' && (
          <View style={styles.cardsStack}>
            <View style={styles.featureCard}>
              <View style={styles.cardTopRow}>
                <AppText variant="bodySmallMedium" color="primary">
                  NIU Academic Repository
                </AppText>
                <AppText variant="caption" color="secondary">
                  {savedResourceTitles.length} saved
                </AppText>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, marginTop: 10 }}
              >
                {(['All', 'PYQs', 'Slides', 'AI/ML', 'Saved'] as const).map((cat) => {
                  const active = resourceFilter === cat;
                  return (
                    <Pressable
                      key={cat}
                      onPress={() => setResourceFilter(cat)}
                      style={[styles.subTabChip, active && styles.subTabChipActive]}
                    >
                      <AppText
                        variant="captionMedium"
                        style={{ color: active ? '#FFFFFF' : theme.colors.textSecondary }}
                      >
                        {cat}
                      </AppText>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {[
              {
                title: 'CSE (AI/ML) 5th Sem – Complete PYQ & Solved Papers Archive',
                meta: 'PDF Bundle · 428 Downloads · Verified by Faculty',
                tag: 'PYQs' as const,
              },
              {
                title: 'DBMS (Korth) & Operating Systems Lecture Slides + Lab Manuals',
                meta: 'NIU SET Repository · Updated Nov 2025',
                tag: 'Slides' as const,
              },
              {
                title: 'Deep Learning & Transformer Architectures – Lab Notebooks',
                meta: 'Jupyter / Colab Repository · AI/ML Study Group',
                tag: 'AI/ML' as const,
              },
              {
                title: 'Data Structures & Algorithms – Semester End PYQ Pack',
                meta: 'PDF + Solutions · 312 Downloads · NIU Coding Club',
                tag: 'PYQs' as const,
              },
            ]
              .filter((res) => {
                if (resourceFilter === 'All') return true;
                if (resourceFilter === 'Saved') return savedResourceTitles.includes(res.title);
                return res.tag === resourceFilter;
              })
              .map((res) => {
                const isSaved = savedResourceTitles.includes(res.title);
                return (
                  <View key={res.title} style={styles.featureCard}>
                    <View style={styles.cardTopRow}>
                      <AppBadge label={res.tag} variant="maroon" size="sm" />
                      {isSaved && <AppBadge label="Bookmarked" variant="olive" size="sm" />}
                    </View>
                    <AppText variant="h3" serif color="primary" style={{ marginTop: 6 }}>
                      {res.title}
                    </AppText>
                    <AppText variant="caption" color="secondary" style={{ marginTop: 4, marginBottom: 12 }}>
                      {res.meta}
                    </AppText>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <AppButton
                        title="Open in Reader"
                        variant="primary"
                        size="sm"
                        onPress={() =>
                          showAlert('Resource Opened', `Loaded "${res.title}" in your NIU Academic Reader.`)
                        }
                      />
                      <AppButton
                        title={isSaved ? 'Saved ✓' : 'Bookmark'}
                        variant={isSaved ? 'secondary' : 'outline'}
                        size="sm"
                        onPress={() =>
                          setSavedResourceTitles((prev) =>
                            prev.includes(res.title)
                              ? prev.filter((t) => t !== res.title)
                              : [...prev, res.title]
                          )
                        }
                      />
                    </View>
                  </View>
                );
              })}
          </View>
        )}

        {/* ================= 7. LOST AND FOUND ================= */}
        {activeModule === 'lost-found' && (
          <View style={styles.cardsStack}>
            <View style={styles.cardTopRow}>
              <AppText variant="h2" serif color="primary">
                Campus Lost & Found
              </AppText>
              <AppButton
                title={showLostFoundForm ? 'Cancel' : '+ Report Item'}
                variant={showLostFoundForm ? 'outline' : 'primary'}
                size="sm"
                onPress={() => setShowLostFoundForm(!showLostFoundForm)}
              />
            </View>

            {showLostFoundForm && (
              <View style={styles.featureCard}>
                <View style={[styles.subTabsBar, { marginBottom: 10 }]}>
                  {(['Lost', 'Found'] as const).map((t) => (
                    <Pressable
                      key={t}
                      onPress={() => setLfType(t)}
                      style={[styles.subTabBtn, lfType === t && styles.subTabBtnActive]}
                    >
                      <AppText
                        variant="captionMedium"
                        style={lfType === t ? styles.subTabTextActive : styles.subTabText}
                      >
                        {t} Item
                      </AppText>
                    </Pressable>
                  ))}
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Item description (e.g. Blue HP Laptop Charger)"
                  placeholderTextColor={theme.colors.textMuted}
                  value={lfTitle}
                  onChangeText={setLfTitle}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Campus location (e.g. NIU Central Library 1st Floor)"
                  placeholderTextColor={theme.colors.textMuted}
                  value={lfLoc}
                  onChangeText={setLfLoc}
                />
                <AppButton
                  title={`Post ${lfType} Notice`}
                  variant="primary"
                  size="sm"
                  onPress={() => {
                    if (!lfTitle.trim()) {
                      showAlert('Item Required', 'Please describe the lost or found item.');
                      return;
                    }
                    setLostFoundItems([
                      {
                        id: `lf-${Date.now()}`,
                        item: `${lfType}: ${lfTitle.trim()}`,
                        loc: `${lfLoc.trim() || 'NIU Campus'} · Just now`,
                        status: lfType,
                      },
                      ...lostFoundItems,
                    ]);
                    setLfTitle('');
                    setLfLoc('');
                    setShowLostFoundForm(false);
                  }}
                />
              </View>
            )}

            {lostFoundItems.map((lf) => {
              const isClaimed = claimedLostFoundIds.includes(lf.id);
              return (
              <View key={lf.id} style={styles.featureCard}>
                <View style={styles.cardTopRow}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <AppBadge label={lf.status} variant={lf.status === 'Found' ? 'olive' : 'maroon'} size="sm" />
                    {isClaimed && <AppBadge label="Claimed / Returned" variant="olive" size="sm" />}
                  </View>
                  <AppText variant="caption" color="secondary">
                    {lf.loc}
                  </AppText>
                </View>
                <AppText variant="h3" serif color="primary" style={{ marginVertical: 8 }}>
                  {lf.item}
                </AppText>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <AppButton
                    title="Contact Finder / Claim"
                    variant="outline"
                    size="sm"
                    onPress={() => router.push('/(tabs)/chats')}
                  />
                  <AppButton
                    title={isClaimed ? 'Resolved ✓' : 'Mark Claimed'}
                    variant={isClaimed ? 'secondary' : 'primary'}
                    size="sm"
                    onPress={() =>
                      setClaimedLostFoundIds((prev) =>
                        prev.includes(lf.id) ? prev.filter((id) => id !== lf.id) : [...prev, lf.id]
                      )
                    }
                  />
                </View>
              </View>
              );
            })}
          </View>
        )}

        {/* ================= 8. MY COLLEGE & 9. HELP CENTER ================= */}
        {(activeModule === 'college' || activeModule === 'help') && (
          <View style={styles.cardsStack}>
            <View style={styles.featureCard}>
              <AppText variant="captionMedium" style={{ color: theme.colors.maroon, marginBottom: 4 }}>
                {activeModule === 'college' ? 'NOIDA INTERNATIONAL UNIVERSITY' : 'NIU CONNECT HELP CENTER'}
              </AppText>
              <AppText variant="h2" serif color="primary" style={{ marginBottom: 8 }}>
                {activeModule === 'college'
                  ? 'School of Engineering & Technology (SET)'
                  : 'Student Support & Verification Desk'}
              </AppText>
              <AppText variant="bodySmall" color="secondary" style={{ lineHeight: 20, marginBottom: 16 }}>
                {activeModule === 'college'
                  ? 'Yamuna Expressway, Sector 17A, Greater Noida · 4,862+ verified students and 128 campus societies.'
                  : 'ERP verification, hackathon registration, or listing moderation — campus council responds within 2 hours.'}
              </AppText>
              <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
                <AppButton
                  title="Open Book Exchange"
                  variant="primary"
                  size="sm"
                  onPress={() => router.push('/marketplace')}
                />
                <AppButton
                  title="Message Campus Support"
                  variant="outline"
                  size="sm"
                  onPress={() => router.push('/(tabs)/chats')}
                />
              </View>
            </View>

            <View style={styles.featureCard}>
              <AppText variant="captionMedium" color="secondary" style={{ marginBottom: 8 }}>
                NIU CAMPUS DESKS & ESSENTIAL CONTACTS
              </AppText>
              {[
                { desk: 'NIU Central Library Desk', info: '8:00 AM – 11:00 PM · library@niu.edu.in' },
                { desk: 'Training & Placement Cell', info: 'SET Block B, Floor 2 · placements@niu.edu.in' },
                { desk: 'IT & ERP Verification Support', info: 'Admin Block Room 104 · erp.help@niu.edu.in' },
                { desk: 'Campus Safety & Student Council', info: '24/7 Duty Desk · safety@niu.edu.in' },
              ].map((item) => (
                <View key={item.desk} style={styles.scheduleSlot}>
                  <View style={{ flex: 1 }}>
                    <AppText variant="bodySmallMedium" color="primary">
                      {item.desk}
                    </AppText>
                    <AppText variant="caption" color="secondary">
                      {item.info}
                    </AppText>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}
      </PageTransitionView>

      {/* Digital NIU Event Pass Modal */}
      <Modal
        visible={Boolean(activePassEvent)}
        transparent
        animationType="fade"
        onRequestClose={() => setActivePassEvent(null)}
      >
        <View style={styles.passModalBackdrop}>
          <Reveal distance={14} scaleIn duration={280} style={{ width: '100%', alignItems: 'center' }}>
          <View style={styles.passCard}>
            <View style={[styles.passHeader, { position: 'relative', overflow: 'hidden' }]}>
              <ArchitecturalGridBackdrop stroke="#FFFFFF" opacity={0.14} />
              <HolographicSheen tint="rgba(255, 255, 255, 0.22)" duration={3000} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <NiuCrestMark size={26} inverted />
                <View>
                  <AppText variant="captionMedium" style={styles.passKicker}>
                    NOIDA INTERNATIONAL UNIVERSITY
                  </AppText>
                  <AppText variant="h3" serif style={{ color: '#FFFFFF' }}>
                    Digital Event Pass
                  </AppText>
                </View>
              </View>
              <Pressable
                onPress={() => setActivePassEvent(null)}
                style={styles.passCloseBtn}
                accessibilityRole="button"
                accessibilityLabel="Close Event Pass"
              >
                <X size={16} color="#FFFFFF" />
              </Pressable>
            </View>

            {activePassEvent && (
              <View style={[styles.passBody, { position: 'relative', overflow: 'hidden' }]}>
                <ArchitecturalGridBackdrop opacity={0.04} />
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <KineticPulseDot size={5} color={theme.colors.success} />
                  <AppBadge label="RSVP CONFIRMED" variant="olive" size="sm" />
                </View>
                <AppText variant="h2" serif color="primary" style={{ marginTop: 8 }}>
                  {activePassEvent.title}
                </AppText>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 6, flexWrap: 'wrap' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Calendar size={12} color={theme.colors.maroon} />
                    <AppText variant="caption" color="secondary">
                      {activePassEvent.date}
                    </AppText>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <MapPin size={12} color={theme.colors.maroon} />
                    <AppText variant="caption" color="secondary">
                      {activePassEvent.venue}
                    </AppText>
                  </View>
                </View>

                <View style={styles.passMetaGrid}>
                  <View style={styles.passMetaCell}>
                    <AppText variant="caption" color="muted">
                      ATTENDEE
                    </AppText>
                    <AppText variant="bodySmallMedium" color="primary">
                      Uttamraj Singh
                    </AppText>
                  </View>
                  <View style={styles.passMetaCell}>
                    <AppText variant="caption" color="muted">
                      ERP ID
                    </AppText>
                    <AppText variant="bodySmallMedium" color="primary">
                      NIU-24-14789
                    </AppText>
                  </View>
                  <View style={styles.passMetaCell}>
                    <AppText variant="caption" color="muted">
                      PASS CODE
                    </AppText>
                    <AppText variant="bodySmallMedium" style={{ color: theme.colors.maroon }}>
                      NIU-{activePassEvent.id.toUpperCase()}-2025
                    </AppText>
                  </View>
                  <View style={styles.passMetaCell}>
                    <AppText variant="caption" color="muted">
                      ADMISSION
                    </AppText>
                    <AppText variant="bodySmallMedium" color="primary">
                      Verified Student
                    </AppText>
                  </View>
                </View>

                <View style={styles.passBarcodeBox}>
                  <View style={styles.passBarcodeStrip}>
                    {[2, 4, 1, 3, 1, 2, 4, 1, 2, 3, 1, 4, 2, 1, 3, 1, 2, 4, 1, 2, 3, 1].map(
                      (w, idx) => (
                        <View
                          key={idx}
                          style={{
                            width: w * 2,
                            height: 28,
                            backgroundColor: theme.colors.textPrimary,
                            opacity: idx % 2 === 0 ? 0.85 : 0.45,
                            borderRadius: 1,
                          }}
                        />
                      )
                    )}
                  </View>
                  <AppText variant="caption" color="muted" style={{ letterSpacing: 1.1, fontSize: 10 }}>
                    PRESENT AT VENUE CHECK-IN DESK
                  </AppText>
                </View>
              </View>
            )}
          </View>
          </Reveal>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.screenPadding,
    paddingVertical: 12,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    padding: 4,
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
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  topPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
  },
  moduleTabsRow: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingVertical: 12,
    gap: 8,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  moduleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  moduleChipActive: {
    backgroundColor: theme.colors.maroon,
    borderColor: theme.colors.maroon,
  },
  moduleChipText: {
    color: theme.colors.textSecondary,
  },
  moduleChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  body: {
    maxWidth: 1040,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: theme.spacing.screenPadding,
    paddingVertical: 18,
  },
  subTabsBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  subTabBtn: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  subTabBtnActive: {
    backgroundColor: theme.colors.maroonLight,
    borderColor: theme.colors.maroon,
  },
  subTabText: {
    color: theme.colors.textSecondary,
  },
  subTabTextActive: {
    color: theme.colors.maroon,
    fontWeight: '700',
  },
  cardsStack: {
    gap: 14,
  },
  featureCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 18,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderSubtle,
  },
  capacityBlock: {
    marginTop: 12,
    gap: 5,
  },
  capacityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroBannerMaroon: {
    backgroundColor: theme.colors.maroon,
    borderRadius: theme.radius.md,
    padding: 18,
  },
  input: {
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
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
  },
  scheduleSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderSubtle,
  },
  subTabChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  subTabChipActive: {
    backgroundColor: theme.colors.maroon,
    borderColor: theme.colors.maroon,
  },
  calendarDateTile: {
    minWidth: 56,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    gap: 2,
  },
  calendarDateTileActive: {
    backgroundColor: theme.colors.maroon,
    borderColor: theme.colors.maroon,
  },
  passModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(32, 32, 39, 0.56)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  passCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
  },
  passHeader: {
    backgroundColor: theme.colors.maroon,
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  passKicker: {
    color: '#E8E8EC',
    fontSize: 10,
    letterSpacing: 1.1,
  },
  passCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  passBody: {
    padding: 18,
  },
  passMetaGrid: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  passMetaCell: {
    width: '47%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 2,
  },
  passBarcodeBox: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    alignItems: 'center',
    gap: 6,
  },
  passBarcodeStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
});
