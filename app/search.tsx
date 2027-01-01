import React, { useState, useRef } from 'react';
import {
  View,
  Animated,
  StyleSheet,
  TextInput,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Search,
  X,
  ChevronLeft,
  SlidersHorizontal,
  Users,
  FolderGit2,
  Compass,
  FileText,
  Layers,
  ShoppingBag,
} from 'lucide-react-native';
import { AppHeader } from '../components/ui/AppHeader';
import { AppText } from '../components/ui/AppText';
import { AppBadge } from '../components/ui/AppBadge';
import { IconButton } from '../components/ui/IconButton';
import { LoadingIndicator } from '../components/ui/LoadingIndicator';
import {
  AnimatedChip,
  Reveal,
  ScalePressable,
  PageTransitionView,
} from '../components/motion';
import { MOTION_SPRING, USE_NATIVE_DRIVER } from '../theme/motion';
import { MarketplaceProductCard } from '../features/marketplace/components/MarketplaceProductCard';
import {
  useMarketplaceListings,
  useToggleSaveListing as useToggleSaveMarketplaceListing,
} from '../features/marketplace/hooks/useMarketplace';
import {
  SearchHistory,
  EmptySearchState,
  SearchResultCard,
  ProjectDetailsModal,
  UserProfileModal,
  CommunityDetailsModal,
  FilterBottomSheet,
} from '../features/explore/components';
import {
  useGlobalSearch,
  useSearchHistory,
  useAddSearchHistory,
  useClearSearchHistory,
  useToggleConnection,
  useToggleFollow,
  useToggleBookmarkProject,
  useToggleCommunityMembership,
} from '../features/explore/hooks/useExplore';
import {
  StudentProfile,
  Project,
  Community,
  DiscoveryFilters,
} from '../features/explore/types';
import { Post } from '../features/feed/types';
import { theme } from '../theme';

type SearchCategoryTab =
  | 'all'
  | 'students'
  | 'projects'
  | 'communities'
  | 'posts'
  | 'marketplace';

const RESULT_TABS: { id: SearchCategoryTab; label: string; icon: any }[] = [
  { id: 'all', label: 'All', icon: Layers },
  { id: 'marketplace', label: 'Books', icon: ShoppingBag },
  { id: 'students', label: 'Scholars', icon: Users },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'communities', label: 'Clubs', icon: Compass },
  { id: 'posts', label: 'Posts', icon: FileText },
];

export default function GlobalSearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.max(135, (screenWidth - theme.spacing.screenPadding * 2 - 12) / 2);

  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(true);
  const focusAnim = useRef(new Animated.Value(1)).current;
  const [selectedTab, setSelectedTab] = useState<SearchCategoryTab>('all');

  const handleFocusChange = (focused: boolean) => {
    setIsFocused(focused);
    Animated.spring(focusAnim, {
      toValue: focused ? 1 : 0,
      ...MOTION_SPRING.tactile,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  };
  const [isFilterSheetVisible, setIsFilterSheetVisible] = useState(false);
  const [activeFilters, setActiveFilters] = useState<DiscoveryFilters>({
    selectedSkills: [],
  });

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(null);
  const [selectedCommunity, setSelectedCommunity] = useState<Community | null>(null);
  const communityMutation = useToggleCommunityMembership();

  // Queries
  const {
    data: searchResults,
    isLoading: isSearchLoading,
    error: searchError,
    refetch,
  } = useGlobalSearch(query, activeFilters);

  const { data: searchHistory = [] } = useSearchHistory();
  const { data: marketplaceMatches = [] } = useMarketplaceListings(
    query.trim() ? { query: query.trim() } : undefined
  );

  // Mutations
  const addHistoryMutation = useAddSearchHistory();
  const clearHistoryMutation = useClearSearchHistory();
  const connectMutation = useToggleConnection();
  const followMutation = useToggleFollow();
  const bookmarkMutation = useToggleBookmarkProject();
  const saveMarketplaceMutation = useToggleSaveMarketplaceListing();

  const handleSelectTerm = (term: string) => {
    setQuery(term);
    addHistoryMutation.mutate(term);
  };

  const handleSearchSubmit = () => {
    if (query.trim()) {
      addHistoryMutation.mutate(query.trim());
    }
  };

  const hasQuery = Boolean(query.trim());
  const students = searchResults?.students || [];
  const projects = searchResults?.projects || [];
  const communities = searchResults?.communities || [];
  const posts = searchResults?.posts || [];
  const marketplaceItems = hasQuery ? marketplaceMatches : [];

  const totalResults = (searchResults?.totalResults || 0) + marketplaceItems.length;
  const hasNoResults = hasQuery && !isSearchLoading && totalResults === 0;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      {/* Top Search Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <View style={styles.searchBarRow}>
          <IconButton
            icon={<ChevronLeft size={22} color={theme.colors.textPrimary} />}
            variant="ghost"
            size="sm"
            onPress={() => router.back()}
            accessibilityLabel="Go back"
          />

          <View style={[styles.inputWrapper, isFocused && styles.inputWrapperFocused]}>
            <Search
              size={17}
              color={isFocused ? theme.colors.maroon : theme.colors.textMuted}
            />
            <TextInput
              style={styles.input}
              placeholder="Scholars, books, labs, clubs…"
              placeholderTextColor={theme.colors.textMuted}
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={handleSearchSubmit}
              onFocus={() => handleFocusChange(true)}
              onBlur={() => handleFocusChange(false)}
              returnKeyType="search"
              autoFocus
              autoCorrect={false}
              selectionColor={theme.colors.maroon}
            />
            {query.length > 0 && (
              <Pressable
                onPress={() => setQuery('')}
                hitSlop={8}
                style={styles.clearButton}
                accessibilityLabel="Clear search input"
              >
                <X size={15} color={theme.colors.textMuted} />
              </Pressable>
            )}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.focusHairline,
                {
                  opacity: focusAnim,
                  transform: [{ scaleX: focusAnim }],
                },
              ]}
            />
          </View>

          <IconButton
            icon={
              <SlidersHorizontal
                size={20}
                color={
                  activeFilters.selectedSkills.length > 0
                    ? theme.colors.maroon
                    : theme.colors.textPrimary
                }
              />
            }
            variant={activeFilters.selectedSkills.length > 0 ? 'maroon' : 'surface'}
            size="sm"
            onPress={() => setIsFilterSheetVisible(true)}
            accessibilityLabel="Filter search"
          />
        </View>

        {/* Category Result Tabs (Visible when user has entered search or browsing) */}
        {hasQuery && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.resultTabsScroll}
          >
            {RESULT_TABS.map((tab) => {
              const isSelected = selectedTab === tab.id;
              const Icon = tab.icon;

              let count = 0;
              if (tab.id === 'all') count = totalResults;
              if (tab.id === 'students') count = students.length;
              if (tab.id === 'projects') count = projects.length;
              if (tab.id === 'marketplace') count = marketplaceItems.length;
              if (tab.id === 'communities') count = communities.length;
              if (tab.id === 'posts') count = posts.length;

              return (
                <AnimatedChip
                  key={tab.id}
                  label={`${tab.label} (${count})`}
                  selected={isSelected}
                  compact
                  leadingIcon={
                    <Icon
                      size={12}
                      color={
                        isSelected
                          ? theme.colors.textInverse
                          : theme.colors.textSecondary
                      }
                    />
                  }
                  onPress={() => setSelectedTab(tab.id)}
                />
              );
            })}
          </ScrollView>
        )}
      </View>

      {/* Main Content Area */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {!hasQuery ? (
          // When no search entered: Display Quick Module Shortcuts + Search History
          <View>
            <View style={{ paddingHorizontal: theme.spacing.screenPadding, paddingTop: theme.spacing.sm, paddingBottom: 6 }}>
              <AppText variant="captionMedium" color="secondary" style={{ letterSpacing: 0.7, marginBottom: 8 }}>
                JUMP TO NIU MODULES
              </AppText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {[
                  { label: 'Book Exchange', route: '/marketplace' },
                  { label: 'Hackathons', route: '/campus/hackathons' },
                  { label: 'Events Calendar', route: '/campus/events' },
                  { label: 'Webinars', route: '/campus/webinars' },
                  { label: 'Academic PYQs', route: '/campus/resources' },
                ].map((mod, idx) => (
                  <Reveal key={mod.label} index={idx} delay={30 + idx * 35} distance={6}>
                    <ScalePressable
                      pressedScale={0.95}
                      onPress={() => router.push(mod.route as any)}
                      contentStyle={{
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        borderRadius: theme.radius.full,
                        backgroundColor: theme.colors.maroonLight,
                        borderWidth: 1,
                        borderColor: theme.colors.border,
                      }}
                    >
                      <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                        {mod.label} →
                      </AppText>
                    </ScalePressable>
                  </Reveal>
                ))}
              </View>
            </View>
            <SearchHistory
              history={searchHistory}
              onSelectTerm={handleSelectTerm}
              onRemoveTerm={() => {}}
              onClearHistory={() => clearHistoryMutation.mutate()}
            />
          </View>
        ) : isSearchLoading ? (
          <View style={styles.loadingBox}>
            <LoadingIndicator size="small" label={`Searching campus directory for "${query}"...`} />
          </View>
        ) : searchError ? (
          <EmptySearchState type="error" onRetry={() => refetch()} />
        ) : hasNoResults ? (
          <EmptySearchState
            type="no_results"
            query={query}
            onResetQuery={() => setQuery('')}
          />
        ) : (
          // Categorized Search Results
          <PageTransitionView transitionKey={selectedTab} style={styles.resultsContainer}>
            {/* 1. Students / People */}
            {(selectedTab === 'all' || selectedTab === 'students') &&
              students.length > 0 && (
                <View style={styles.sectionBlock}>
                  <View style={styles.sectionHeader}>
                    <Users size={14} color={theme.colors.maroon} />
                    <AppText variant="captionMedium" color="secondary" style={styles.sectionKicker}>
                      SCHOLARS ({students.length})
                    </AppText>
                  </View>
                  {students.map((student) => (
                    <SearchResultCard
                      key={student.id}
                      type="student"
                      data={student}
                      onPress={() =>
                        router.push({
                          pathname: '/student/[id]',
                          params: {
                            id: student.id,
                            name: student.user.fullName,
                            role: student.user.courseOrBranch,
                            college: student.user.collegeName,
                          },
                        })
                      }
                    />
                  ))}
                </View>
              )}

            {/* 2. Projects */}
            {(selectedTab === 'all' || selectedTab === 'projects') &&
              projects.length > 0 && (
                <View style={styles.sectionBlock}>
                  <View style={styles.sectionHeader}>
                    <FolderGit2 size={14} color={theme.colors.olive} />
                    <AppText variant="captionMedium" color="secondary" style={styles.sectionKicker}>
                      PROJECTS ({projects.length})
                    </AppText>
                  </View>
                  {projects.map((proj) => (
                    <SearchResultCard
                      key={proj.id}
                      type="project"
                      data={proj}
                      onPress={() => setSelectedProject(proj)}
                    />
                  ))}
                </View>
              )}

            {/* 3. Communities */}
            {(selectedTab === 'all' || selectedTab === 'communities') &&
              communities.length > 0 && (
                <View style={styles.sectionBlock}>
                  <View style={styles.sectionHeader}>
                    <Compass size={14} color={theme.colors.maroon} />
                    <AppText variant="captionMedium" color="secondary" style={styles.sectionKicker}>
                      COMMUNITIES ({communities.length})
                    </AppText>
                  </View>
                  {communities.map((comm) => (
                    <SearchResultCard
                      key={comm.id}
                      type="community"
                      data={comm}
                      onPress={() => setSelectedCommunity(comm)}
                    />
                  ))}
                </View>
              )}

            {/* 4. Posts */}
            {(selectedTab === 'all' || selectedTab === 'posts') &&
              posts.length > 0 && (
                <View style={styles.sectionBlock}>
                  <View style={styles.sectionHeader}>
                    <FileText size={14} color={theme.colors.textPrimary} />
                    <AppText variant="captionMedium" color="secondary" style={styles.sectionKicker}>
                      DISCUSSIONS ({posts.length})
                    </AppText>
                  </View>
                  {posts.map((post) => (
                    <SearchResultCard
                      key={post.id}
                      type="post"
                      data={post}
                      onPress={() =>
                        router.push({
                          pathname: '/post/[id]',
                          params: { id: post.id },
                        })
                      }
                    />
                  ))}
                </View>
              )}

            {/* 5. Marketplace */}
            {(selectedTab === 'all' || selectedTab === 'marketplace') &&
              marketplaceItems.length > 0 && (
                <View style={styles.sectionBlock}>
                  <View style={styles.sectionHeader}>
                    <ShoppingBag size={14} color={theme.colors.maroon} />
                    <AppText variant="captionMedium" color="secondary" style={styles.sectionKicker}>
                      NIU BOOK EXCHANGE ({marketplaceItems.length})
                    </AppText>
                  </View>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                    {marketplaceItems.map((item) => (
                      <MarketplaceProductCard
                        key={item.id}
                        listing={item}
                        width={cardWidth}
                        onPress={() =>
                          router.push({
                            pathname: '/marketplace/[id]',
                            params: { id: item.id },
                          })
                        }
                        onToggleSave={() => saveMarketplaceMutation.mutate(item.id)}
                      />
                    ))}
                  </View>
                </View>
              )}
          </PageTransitionView>
        )}
      </ScrollView>

      {/* Filter Bottom Sheet */}
      <FilterBottomSheet
        visible={isFilterSheetVisible}
        filters={activeFilters}
        onApply={(f) => setActiveFilters(f)}
        onReset={() => setActiveFilters({ selectedSkills: [] })}
        onClose={() => setIsFilterSheetVisible(false)}
      />

      {/* Project Details Modal */}
      <ProjectDetailsModal
        project={selectedProject}
        visible={selectedProject !== null}
        onClose={() => setSelectedProject(null)}
        onBookmark={() => {
          if (selectedProject) {
            bookmarkMutation.mutate(selectedProject.id);
            setSelectedProject({
              ...selectedProject,
              isBookmarked: !selectedProject.isBookmarked,
            });
          }
        }}
      />

      {/* User Profile Modal */}
      <UserProfileModal
        student={selectedStudent}
        visible={selectedStudent !== null}
        onClose={() => setSelectedStudent(null)}
        onToggleConnect={() => {
          if (selectedStudent) {
            connectMutation.mutate(selectedStudent.id);
            const current = selectedStudent.connectionStatus;
            setSelectedStudent({
              ...selectedStudent,
              connectionStatus:
                current === 'none'
                  ? 'pending'
                  : current === 'pending'
                  ? 'connected'
                  : 'none',
            });
          }
        }}
        onToggleFollow={() => {
          if (selectedStudent) {
            followMutation.mutate(selectedStudent.id);
            setSelectedStudent({
              ...selectedStudent,
              isFollowing: !selectedStudent.isFollowing,
            });
          }
        }}
      />

      {/* Community Details Modal */}
      <CommunityDetailsModal
        community={selectedCommunity}
        visible={selectedCommunity !== null}
        onClose={() => setSelectedCommunity(null)}
        onToggleJoin={() => {
          if (selectedCommunity) {
            communityMutation.mutate(selectedCommunity.id);
            const nextJoined = !selectedCommunity.isJoined;
            setSelectedCommunity({
              ...selectedCommunity,
              isJoined: nextJoined,
              memberCount: Math.max(
                0,
                selectedCommunity.memberCount + (nextJoined ? 1 : -1)
              ),
            });
          }
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderSubtle,
    paddingHorizontal: theme.spacing.screenPadding,
    paddingBottom: theme.spacing.sm,
  },
  searchBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing.sm,
    height: 42,
    overflow: 'hidden',
    position: 'relative',
  },
  inputWrapperFocused: {
    borderColor: theme.colors.maroon,
  },
  focusHairline: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 0,
    height: 2,
    borderRadius: 1,
    backgroundColor: theme.colors.maroon,
  },
  input: {
    flex: 1,
    height: '100%',
    marginLeft: 6,
    color: theme.colors.textPrimary,
    fontFamily: theme.fontFamilies.sans.regular,
    fontSize: 14,
  },
  clearButton: {
    padding: 4,
  },
  resultTabsScroll: {
    gap: 6,
    paddingTop: theme.spacing.sm,
    alignItems: 'center',
  },
  resultTabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  resultTabChipSelected: {
    backgroundColor: theme.colors.maroon,
    borderColor: theme.colors.maroon,
  },
  resultTabText: {
    color: theme.colors.textSecondary,
    fontSize: 11,
  },
  resultTabTextSelected: {
    color: theme.colors.textInverse,
    fontFamily: theme.fontFamilies.sans.semiBold,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: theme.spacing.sm,
  },
  loadingBox: {
    paddingVertical: theme.spacing.huge,
    alignItems: 'center',
  },
  resultsContainer: {
    paddingBottom: theme.spacing.xl,
  },
  sectionBlock: {
    marginBottom: theme.spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: theme.spacing.sm,
  },
  sectionKicker: {
    fontSize: 10,
    letterSpacing: theme.letterSpacing.wider,
  },
});
