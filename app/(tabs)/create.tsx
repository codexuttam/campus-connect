import React, { useState } from 'react';
import { View, StyleSheet, Pressable, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { ShoppingBag, PenSquare, FolderGit2, ChevronRight, Cpu, Radio, Layers } from 'lucide-react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppText } from '../../components/ui/AppText';
import { AppButton } from '../../components/ui/AppButton';
import { Reveal, ScalePressable, PageTransitionView } from '../../components/motion';
import { CreatePostForm } from '../../features/feed/components/CreatePostForm';
import { useCreatePost } from '../../features/feed/hooks/useFeed';
import { useCreateProject } from '../../features/explore/hooks/useExplore';
import { PostCategory, PostVisibility } from '../../features/feed/types';
import { ProjectCategory } from '../../features/explore/types';
import { theme } from '../../theme';
import { showAlert } from '../../services/dialog';

const PROJECT_CATEGORIES: ProjectCategory[] = [
  'AI / ML',
  'Open Source',
  'Robotics',
  'Design',
  'FinTech',
  'Social Impact',
];

export default function CreateScreen() {
  const router = useRouter();
  const createPostMutation = useCreatePost();
  const createProjectMutation = useCreateProject();

  const [mode, setMode] = useState<'discussion' | 'project'>('discussion');
  const [projTitle, setProjTitle] = useState('');
  const [projTagline, setProjTagline] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projCategory, setProjCategory] = useState<ProjectCategory>('AI / ML');
  const [projSkills, setProjSkills] = useState('React Native, Python, PyTorch');

  const handlePublishPost = async (data: {
    content: string;
    images?: string[];
    category: PostCategory;
    visibility: PostVisibility;
  }) => {
    await createPostMutation.mutateAsync(data);
    router.replace('/(tabs)');
  };

  const handlePublishProject = async () => {
    if (projTitle.trim().length < 4 || projDesc.trim().length < 10) {
      showAlert(
        'Incomplete Project',
        'Please enter a project title (min 4 chars) and short description (min 10 chars).'
      );
      return;
    }

    await createProjectMutation.mutateAsync({
      title: projTitle,
      tagline: projTagline || 'Student-led initiative at Noida International University',
      description: projDesc,
      category: projCategory,
      technologies: projSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      seekingRoles: ['Frontend / Mobile Dev', 'AI / Backend Engineer'],
    });

    setProjTitle('');
    setProjTagline('');
    setProjDesc('');
    showAlert('Project Published', 'Your project is now live on NIU Connect Explore!');
    router.replace('/(tabs)/explore');
  };

  return (
    <ScreenContainer scrollable safeTop padded={false} style={styles.container}>
      <AppHeader
        title={mode === 'discussion' ? 'New Discussion' : 'Launch Project'}
        serifTitle
        borderBottom={false}
      />

      <View style={styles.content}>
        {/* 3-Way Segmented Switcher: Discussion | Project | Book Exchange */}
        <View style={styles.modeSwitcher}>
          <Pressable
            onPress={() => setMode('discussion')}
            style={[styles.modeTab, mode === 'discussion' && styles.modeTabActive]}
          >
            <PenSquare
              size={13}
              color={mode === 'discussion' ? theme.colors.maroon : theme.colors.textSecondary}
            />
            <AppText
              variant="captionMedium"
              style={mode === 'discussion' ? styles.modeTabTextActive : styles.modeTabText}
            >
              Post
            </AppText>
          </Pressable>

          <Pressable
            onPress={() => setMode('project')}
            style={[styles.modeTab, mode === 'project' && styles.modeTabActive]}
          >
            <FolderGit2
              size={13}
              color={mode === 'project' ? theme.colors.maroon : theme.colors.textSecondary}
            />
            <AppText
              variant="captionMedium"
              style={mode === 'project' ? styles.modeTabTextActive : styles.modeTabText}
            >
              Project
            </AppText>
          </Pressable>

          <Pressable
            onPress={() => router.push('/marketplace/create')}
            style={styles.modeTab}
          >
            <ShoppingBag size={13} color={theme.colors.textSecondary} />
            <AppText variant="captionMedium" style={styles.modeTabText}>
              Book / Sell
            </AppText>
          </Pressable>
        </View>

        <PageTransitionView transitionKey={mode}>
        {mode === 'discussion' ? (
          <>
            <Reveal delay={30} distance={8} style={styles.kickerSection}>
              <AppText variant="captionMedium" color="secondary" style={styles.kicker}>
                NIU DISCOURSE
              </AppText>
              <AppText variant="h1" serif color="primary" style={styles.title}>
                Publish to Campus
              </AppText>
            </Reveal>

            <Reveal delay={80} distance={8}>
            <ScalePressable
              onPress={() => router.push('/marketplace/create')}
              contentStyle={styles.marketplaceBanner}
              accessibilityRole="button"
              accessibilityLabel="Sell on NIU Book Exchange"
            >
              <View style={styles.bannerLeft}>
                <View style={styles.bannerIcon}>
                  <ShoppingBag size={18} color={theme.colors.maroon} />
                </View>
                <View>
                  <AppText variant="captionMedium" color="primary">
                    Listing textbooks or lab gear?
                  </AppText>
                  <AppText variant="caption" color="secondary">
                    Open NIU Book Exchange (₹)
                  </AppText>
                </View>
              </View>
              <ChevronRight size={16} color={theme.colors.textSecondary} />
            </ScalePressable>
            </Reveal>

            <Reveal delay={130} distance={10}>
            <CreatePostForm
              onPublish={handlePublishPost}
              isLoading={createPostMutation.isPending}
              onCancel={() => router.back()}
            />
            </Reveal>
          </>
        ) : (
          <View style={styles.projectFormCard}>
            <AppText variant="captionMedium" style={styles.kicker}>
              NIU COLLABORATION HUB
            </AppText>
            <AppText variant="h1" serif color="primary" style={styles.title}>
              Launch a Project
            </AppText>
            <AppText variant="bodySmall" color="secondary" style={{ marginBottom: 14 }}>
              Recruit verified NIU teammates for labs and hackathons.
            </AppText>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              {[
                {
                  label: 'CodeSprint AI Agent',
                  icon: Cpu,
                  title: 'NIU Campus RAG Study Copilot',
                  tagline: 'Instant semester PYQ & syllabus Q&A assistant for NIU students',
                  desc: 'Building a retrieval-augmented study assistant trained on NIU SET syllabi and previous-year question papers for NIU CodeSprint 2026.',
                  cat: 'AI / ML' as ProjectCategory,
                  skills: 'Python, LangChain, FastAPI, React Native',
                },
                {
                  label: 'SIH Smart Campus',
                  icon: Radio,
                  title: 'Smart Energy & Classroom Telemetry',
                  tagline: 'IoT occupancy & power optimization across NIU academic blocks',
                  desc: 'Designing low-cost ESP32 sensor nodes and a real-time analytics dashboard for Smart India Hackathon 2026.',
                  cat: 'Robotics' as ProjectCategory,
                  skills: 'ESP32, Embedded C, TypeScript, MQTT',
                },
                {
                  label: 'NIU Design Kit',
                  icon: Layers,
                  title: 'NIU Student Design System',
                  tagline: 'Accessible React Native & Web components for student clubs',
                  desc: 'Creating an open-source component library and Figma kit so every NIU society can ship event microsites in hours.',
                  cat: 'Design' as ProjectCategory,
                  skills: 'Figma, React Native, TypeScript',
                },
              ].map((tpl) => {
                const TplIcon = tpl.icon;
                return (
                  <ScalePressable
                    key={tpl.label}
                    pressedScale={0.95}
                    onPress={() => {
                      setProjTitle(tpl.title);
                      setProjTagline(tpl.tagline);
                      setProjDesc(tpl.desc);
                      setProjCategory(tpl.cat);
                      setProjSkills(tpl.skills);
                    }}
                    contentStyle={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                      paddingHorizontal: 11,
                      paddingVertical: 6,
                      borderRadius: theme.radius.full,
                      backgroundColor: theme.colors.surface,
                      borderWidth: 1,
                      borderColor: theme.colors.border,
                    }}
                  >
                    <TplIcon size={12} color={theme.colors.maroon} />
                    <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                      {tpl.label}
                    </AppText>
                  </ScalePressable>
                );
              })}
            </View>

            <AppText variant="captionMedium" color="secondary" style={styles.fieldLabel}>
              PROJECT TITLE *
            </AppText>
            <TextInput
              style={styles.input}
              placeholder="e.g. NIU Smart Attendance Vision System"
              placeholderTextColor={theme.colors.textMuted}
              value={projTitle}
              onChangeText={setProjTitle}
            />

            <AppText variant="captionMedium" color="secondary" style={styles.fieldLabel}>
              ONE-LINE TAGLINE
            </AppText>
            <TextInput
              style={styles.input}
              placeholder="e.g. Real-time classroom analytics for SET labs"
              placeholderTextColor={theme.colors.textMuted}
              value={projTagline}
              onChangeText={setProjTagline}
            />

            <AppText variant="captionMedium" color="secondary" style={styles.fieldLabel}>
              CATEGORY
            </AppText>
            <View style={styles.catChipsWrap}>
              {PROJECT_CATEGORIES.map((cat) => {
                const isSelected = projCategory === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setProjCategory(cat)}
                    style={[styles.catChip, isSelected && styles.catChipSelected]}
                  >
                    <AppText
                      variant="captionMedium"
                      style={isSelected ? { color: '#FFFFFF' } : { color: theme.colors.textPrimary }}
                    >
                      {cat}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>

            <AppText variant="captionMedium" color="secondary" style={styles.fieldLabel}>
              TECH STACK (COMMA SEPARATED)
            </AppText>
            <TextInput
              style={styles.input}
              placeholder="React Native, Python, PyTorch"
              placeholderTextColor={theme.colors.textMuted}
              value={projSkills}
              onChangeText={setProjSkills}
            />

            <AppText variant="captionMedium" color="secondary" style={styles.fieldLabel}>
              DESCRIPTION & ROLES NEEDED *
            </AppText>
            <TextInput
              style={[styles.input, { height: 96, textAlignVertical: 'top', paddingTop: 10 }]}
              placeholder="Describe what you're building and which NIU teammates you're looking for..."
              placeholderTextColor={theme.colors.textMuted}
              multiline
              value={projDesc}
              onChangeText={setProjDesc}
            />

            <AppButton
              title="Publish Project to Explore"
              variant="primary"
              fullWidth
              loading={createProjectMutation.isPending}
              onPress={handlePublishProject}
              style={{ marginTop: 6 }}
            />
          </View>
        )}
        </PageTransitionView>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
  },
  content: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingBottom: theme.spacing.massive,
  },
  modeSwitcher: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 3,
    marginBottom: theme.spacing.md,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: theme.radius.sm,
  },
  modeTabActive: {
    backgroundColor: theme.colors.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  modeTabText: {
    color: theme.colors.textSecondary,
  },
  modeTabTextActive: {
    color: theme.colors.maroon,
    fontWeight: '700',
  },
  kickerSection: {
    marginBottom: theme.spacing.md,
  },
  kicker: {
    letterSpacing: theme.letterSpacing.wider,
    marginBottom: 2,
    fontSize: 11,
    color: theme.colors.maroon,
  },
  title: {
    marginBottom: 4,
  },
  marketplaceBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surface,
    padding: 10,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.md,
  },
  marketplaceBannerPressed: {
    backgroundColor: theme.colors.surfaceLight,
  },
  bannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bannerIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.maroonLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  projectFormCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 16,
  },
  fieldLabel: {
    fontSize: 10.5,
    letterSpacing: 0.6,
    marginBottom: 4,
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
  catChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  catChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  catChipSelected: {
    backgroundColor: theme.colors.maroon,
    borderColor: theme.colors.maroon,
  },
});
