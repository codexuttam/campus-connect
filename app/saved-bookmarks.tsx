import React, { useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Bookmark, FolderGit2, FileText, ShoppingBag } from 'lucide-react-native';
import { ScreenContainer } from '../components/common/ScreenContainer';
import { AppHeader } from '../components/ui/AppHeader';
import { AppText } from '../components/ui/AppText';
import { AppCard } from '../components/ui/AppCard';
import { AppButton } from '../components/ui/AppButton';
import {
  Reveal,
  PageTransitionView,
  SlidingSegmentedControl,
  ScalePressable,
} from '../components/motion';
import { PostCard } from '../features/feed/components/PostCard';
import { ProjectCard } from '../features/explore/components/ProjectCard';
import { ProjectDetailsModal } from '../features/explore/components/ProjectDetailsModal';
import {
  useCampusFeed,
  useLikePost,
  useSavePost,
  useDeletePost,
  useReportPost,
  useVotePoll,
} from '../features/feed/hooks/useFeed';
import {
  useTrendingProjects,
  useToggleBookmarkProject,
} from '../features/explore/hooks/useExplore';
import { Project } from '../features/explore/types';
import { theme } from '../theme';

type BookmarksTab = 'posts' | 'projects';

export default function SavedBookmarksScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<BookmarksTab>('posts');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const { data: feedData } = useCampusFeed({ filter: 'for-you', category: 'all' });
  const { data: projects = [] } = useTrendingProjects();

  const likeMutation = useLikePost();
  const savePostMutation = useSavePost();
  const deleteMutation = useDeletePost();
  const reportMutation = useReportPost();
  const votePollMutation = useVotePoll();
  const bookmarkProjectMutation = useToggleBookmarkProject();

  const savedPosts = (feedData?.posts || []).filter((p) => p.isSaved);
  const bookmarkedProjects = projects.filter((p) => p.isBookmarked);

  return (
    <ScreenContainer scrollable safeTop padded={false} style={styles.container}>
      <AppHeader
        title="Saved Bookmarks"
        serifTitle
        showBack
        onBack={() => router.back()}
        borderBottom={false}
      />

      {/* Tabs */}
      <View style={styles.tabsRow}>
        <SlidingSegmentedControl
          options={[
            { id: 'posts', label: `Posts (${savedPosts.length})` },
            { id: 'projects', label: `Projects (${bookmarkedProjects.length})` },
          ]}
          selectedId={activeTab}
          onSelect={setActiveTab}
          style={{ flex: 1 }}
        />

        <ScalePressable
          pressedScale={0.95}
          onPress={() => router.push('/marketplace/saved')}
          contentStyle={styles.booksLinkPill}
        >
          <ShoppingBag size={13} color={theme.colors.maroon} />
          <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
            Books →
          </AppText>
        </ScalePressable>
      </View>

      <PageTransitionView transitionKey={activeTab} style={styles.content}>
        {activeTab === 'posts' ? (
          savedPosts.length === 0 ? (
            <AppCard variant="surface" padding="lg" style={styles.emptyCard}>
              <Bookmark size={26} color={theme.colors.textMuted} />
              <AppText variant="h3" serif color="primary" style={styles.emptyTitle}>
                No saved posts
              </AppText>
              <AppText variant="bodySmall" color="secondary" align="center" style={styles.emptySub}>
                Bookmark feed posts to revisit.
              </AppText>
              <AppButton
                title="Open Feed"
                variant="primary"
                size="sm"
                onPress={() => router.push('/(tabs)')}
              />
            </AppCard>
          ) : (
            savedPosts.map((post, idx) => (
              <Reveal key={post.id} index={idx} distance={8}>
              <PostCard
                post={post}
                onPress={() =>
                  router.push({ pathname: '/post/[id]', params: { id: post.id } })
                }
                onPressAuthor={() =>
                  router.push({
                    pathname: '/student/[id]',
                    params: {
                      id: post.author.id,
                      name: post.author.fullName,
                      role: post.author.courseOrBranch,
                      college: post.author.collegeName,
                    },
                  })
                }
                onLike={() => likeMutation.mutate(post.id)}
                onSave={() => savePostMutation.mutate(post.id)}
                onDelete={() => deleteMutation.mutate(post.id)}
                onReport={(reason) => reportMutation.mutate({ postId: post.id, reason })}
                onVotePoll={(optionId) => votePollMutation.mutate({ postId: post.id, optionId })}
              />
              </Reveal>
            ))
          )
        ) : bookmarkedProjects.length === 0 ? (
          <AppCard variant="surface" padding="lg" style={styles.emptyCard}>
            <FolderGit2 size={26} color={theme.colors.textMuted} />
            <AppText variant="h3" serif color="primary" style={styles.emptyTitle}>
              No saved projects
            </AppText>
            <AppText variant="bodySmall" color="secondary" align="center" style={styles.emptySub}>
              Bookmark student labs in Explore.
            </AppText>
            <AppButton
              title="Explore Labs"
              variant="primary"
              size="sm"
              onPress={() => router.push('/(tabs)/explore')}
            />
          </AppCard>
        ) : (
          bookmarkedProjects.map((project, idx) => (
            <Reveal key={project.id} index={idx} distance={8}>
            <ProjectCard
              project={project}
              onPress={() => setSelectedProject(project)}
              onBookmark={() => bookmarkProjectMutation.mutate(project.id)}
            />
            </Reveal>
          ))
        )}
      </PageTransitionView>

      <ProjectDetailsModal
        project={selectedProject}
        visible={selectedProject !== null}
        onClose={() => setSelectedProject(null)}
        onBookmark={() => {
          if (selectedProject) {
            bookmarkProjectMutation.mutate(selectedProject.id);
            setSelectedProject({
              ...selectedProject,
              isBookmarked: !selectedProject.isBookmarked,
            });
          }
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: theme.spacing.xs,
    paddingBottom: theme.spacing.md,
  },
  booksLinkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.maroonLight,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  content: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingBottom: theme.spacing.huge,
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.xxl,
  },
  emptyTitle: {
    marginTop: 10,
    marginBottom: 4,
  },
  emptySub: {
    maxWidth: 270,
    lineHeight: 18,
    marginBottom: theme.spacing.md,
  },
});
