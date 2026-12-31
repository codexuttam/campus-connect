import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  Pressable,
  useWindowDimensions,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { PackageOpen, Plus, X, ShieldCheck } from 'lucide-react-native';
import { ScreenContainer } from '../../../components/common/ScreenContainer';
import { LoadingIndicator } from '../../../components/ui/LoadingIndicator';
import { AppText } from '../../../components/ui/AppText';
import { AppButton } from '../../../components/ui/AppButton';
import { Reveal, PageTransitionView, ScalePressable } from '../../../components/motion';
import {
  MarketplaceHeader,
  MarketplaceSearchBar,
  MarketplaceCategoryChips,
  MarketplaceProductCard,
  MarketplaceFilterSheet,
  MarketplaceProductSkeletonGrid,
} from '../components';
import {
  useMarketplaceListings,
  useSavedListings,
  useToggleSaveListing,
  useDebounce,
} from '../hooks/useMarketplace';
import {
  MarketplaceCategory,
  MarketplaceFilters,
  MarketplaceListing,
} from '../types';
import { getConditionLabel, MARKETPLACE_CURRENCY } from '../utils/formatters';
import { theme } from '../../../theme';

const COLUMN_GAP = 12;
const PADDING = theme.spacing.screenPadding;

type SectionTab = 'recent' | 'recommended' | 'free';

export const MarketplaceHomeScreen: React.FC = () => {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.max(135, (screenWidth - PADDING * 2 - COLUMN_GAP) / 2);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<MarketplaceCategory>('all');
  const [activeTab, setActiveTab] = useState<SectionTab>('recent');
  const [isFilterSheetVisible, setIsFilterSheetVisible] = useState(false);
  const [filters, setFilters] = useState<MarketplaceFilters>({
    sortBy: 'newest',
  });

  const debouncedSearch = useDebounce(searchQuery, 300);

  // Compute combined filter query
  const effectiveFilters: MarketplaceFilters = useMemo(() => {
    const combined: MarketplaceFilters = {
      ...filters,
      query: debouncedSearch,
      category: activeTab === 'free' ? 'free_items' : selectedCategory,
    };
    return combined;
  }, [filters, debouncedSearch, selectedCategory, activeTab]);

  // Queries & Mutations
  const {
    data: listings = [],
    isLoading,
    isRefetching,
    refetch,
  } = useMarketplaceListings(effectiveFilters);

  const { data: savedListings = [] } = useSavedListings();
  const toggleSaveMutation = useToggleSaveListing();

  // Filter listings based on active tab if no explicit search is overriding
  const displayedListings = useMemo(() => {
    if (debouncedSearch.trim().length > 0) {
      return listings;
    }
    if (activeTab === 'recommended') {
      return [...listings].sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
    }
    if (activeTab === 'free') {
      return listings.filter((l) => l.listingType === 'free' || l.price === 0);
    }
    return listings;
  }, [listings, activeTab, debouncedSearch]);

  const hasActiveAdvancedFilters =
    Boolean(filters.minPrice) ||
    Boolean(filters.maxPrice) ||
    Boolean(filters.condition) ||
    Boolean(filters.listingType) ||
    filters.sortBy !== 'newest';

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setActiveTab('recent');
    setFilters({ sortBy: 'newest' });
  };

  const renderProductItem = ({ item, index }: { item: MarketplaceListing; index: number }) => (
    <Reveal index={index} distance={10}>
      <MarketplaceProductCard
        listing={item}
        width={cardWidth}
        onPress={() =>
          router.push({
            pathname: '/marketplace/[id]',
            params: { id: item.id },
          })
        }
        onToggleSave={() => toggleSaveMutation.mutate(item.id)}
      />
    </Reveal>
  );

  return (
    <ScreenContainer safeTop padded={false} style={styles.container}>
      {/* Marketplace Header */}
      <MarketplaceHeader
        savedCount={savedListings.length}
        showBack
      />

      {/* Search Bar with Filter Sheet Trigger */}
      <MarketplaceSearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        onClear={() => setSearchQuery('')}
        onFilterPress={() => setIsFilterSheetVisible(true)}
        hasActiveFilters={hasActiveAdvancedFilters}
      />

      {/* Horizontal Category Chips */}
      <MarketplaceCategoryChips
        selectedCategory={selectedCategory}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          if (cat === 'free_items') {
            setActiveTab('free');
          } else if (activeTab === 'free') {
            setActiveTab('recent');
          }
        }}
      />

      {/* Progressive Disclosure Section Pills (Recent, Recommended, Free Items) */}
      <View style={styles.sectionTabsWrapper}>
        <View style={styles.sectionTabs}>
          <Pressable
            onPress={() => {
              setActiveTab('recent');
              if (selectedCategory === 'free_items') setSelectedCategory('all');
            }}
            style={[styles.sectionTab, activeTab === 'recent' && styles.sectionTabActive]}
          >
            <AppText
              variant="captionMedium"
              style={[styles.sectionTabText, activeTab === 'recent' && styles.sectionTabTextActive]}
            >
              Recent Listings
            </AppText>
          </Pressable>

          <Pressable
            onPress={() => {
              setActiveTab('recommended');
              if (selectedCategory === 'free_items') setSelectedCategory('all');
            }}
            style={[styles.sectionTab, activeTab === 'recommended' && styles.sectionTabActive]}
          >
            <AppText
              variant="captionMedium"
              style={[styles.sectionTabText, activeTab === 'recommended' && styles.sectionTabTextActive]}
            >
              Recommended
            </AppText>
          </Pressable>

          <Pressable
            onPress={() => {
              setActiveTab('free');
              setSelectedCategory('free_items');
            }}
            style={[styles.sectionTab, activeTab === 'free' && styles.sectionTabActive]}
          >
            <AppText
              variant="captionMedium"
              style={[styles.sectionTabText, activeTab === 'free' && styles.sectionTabTextActive]}
            >
              Free Items
            </AppText>
          </Pressable>
        </View>
      </View>

      {/* Active Filter Chips, Quick Sort & Live Count Summary Bar */}
      <View style={styles.metaBar}>
        <View style={styles.verifiedHint}>
          <ShieldCheck size={13} color={theme.colors.olive} />
          <AppText variant="caption" color="secondary">
            {displayedListings.length} {displayedListings.length === 1 ? 'item' : 'items'}
          </AppText>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.activeFilterPills}
        >
          {(
            [
              { id: 'newest', label: 'Newest' },
              { id: 'price_low', label: 'Price ↑' },
              { id: 'price_high', label: 'Price ↓' },
            ] as const
          ).map((sortOpt) => {
            const isSelected = (filters.sortBy || 'newest') === sortOpt.id;
            return (
              <Pressable
                key={sortOpt.id}
                onPress={() => setFilters({ ...filters, sortBy: sortOpt.id })}
                style={[
                  styles.quickSortChip,
                  isSelected && styles.quickSortChipActive,
                ]}
              >
                <AppText
                  variant="caption"
                  style={[
                    styles.quickSortText,
                    isSelected && styles.quickSortTextActive,
                  ]}
                >
                  {sortOpt.label}
                </AppText>
              </Pressable>
            );
          })}

          <Pressable
            onPress={() =>
              setFilters({
                ...filters,
                maxPrice: filters.maxPrice === 500 ? undefined : 500,
              })
            }
            style={[
              styles.quickSortChip,
              filters.maxPrice === 500 && styles.quickSortChipActive,
            ]}
          >
            <AppText
              variant="caption"
              style={[
                styles.quickSortText,
                filters.maxPrice === 500 && styles.quickSortTextActive,
              ]}
            >
              Under ₹500
            </AppText>
          </Pressable>

          {filters.condition && (
            <Pressable
              onPress={() => setFilters({ ...filters, condition: undefined })}
              style={styles.activeFilterTag}
            >
              <AppText variant="caption" style={styles.activeFilterTagText}>
                {getConditionLabel(filters.condition)}
              </AppText>
              <X size={11} color={theme.colors.maroon} />
            </Pressable>
          )}
          {filters.listingType && (
            <Pressable
              onPress={() => setFilters({ ...filters, listingType: undefined })}
              style={styles.activeFilterTag}
            >
              <AppText variant="caption" style={styles.activeFilterTagText}>
                {filters.listingType.toUpperCase()}
              </AppText>
              <X size={11} color={theme.colors.maroon} />
            </Pressable>
          )}
          {(filters.minPrice || filters.maxPrice) && (
            <Pressable
              onPress={() =>
                setFilters({ ...filters, minPrice: undefined, maxPrice: undefined })
              }
              style={styles.activeFilterTag}
            >
              <AppText variant="caption" style={styles.activeFilterTagText}>
                {MARKETPLACE_CURRENCY}{filters.minPrice || 0}–{filters.maxPrice ? `${MARKETPLACE_CURRENCY}${filters.maxPrice}` : 'Any'}
              </AppText>
              <X size={11} color={theme.colors.maroon} />
            </Pressable>
          )}
        </ScrollView>
      </View>

      {/* Two-Column Responsive Virtualized Grid */}
      {isLoading ? (
        <MarketplaceProductSkeletonGrid cardWidth={cardWidth} count={6} />
      ) : (
        <PageTransitionView transitionKey={`${activeTab}-${selectedCategory}`} style={{ flex: 1 }}>
        <FlatList
          data={displayedListings}
          renderItem={renderProductItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => {
                refetch();
              }}
              tintColor={theme.colors.maroon}
              colors={[theme.colors.maroon]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <PackageOpen size={36} color={theme.colors.textSecondary} strokeWidth={1.5} />
              </View>
              <AppText variant="h3" serif color="primary" align="center" style={styles.emptyTitle}>
                No listings found
              </AppText>
              <AppText variant="bodySmall" color="secondary" align="center" style={styles.emptySub}>
                {searchQuery
                  ? `No campus products match "${searchQuery}". Try a broader term or reset filters.`
                  : 'There are currently no listings in this category. Be the first to list an item!'}
              </AppText>
              <View style={styles.emptyActions}>
                {(searchQuery || selectedCategory !== 'all' || hasActiveAdvancedFilters) && (
                  <AppButton
                    variant="outline"
                    title="Reset All Filters"
                    onPress={handleClearFilters}
                    size="sm"
                  />
                )}
                <AppButton
                  variant="primary"
                  title="List an Item"
                  onPress={() => router.push('/marketplace/create')}
                  size="sm"
                />
              </View>
            </View>
          }
        />
        </PageTransitionView>
      )}

      {/* Floating Sell Action Pill */}
      <ScalePressable
        onPress={() => router.push('/marketplace/create')}
        pressedScale={0.94}
        style={styles.fabWrap}
        contentStyle={styles.fab}
        accessibilityRole="button"
        accessibilityLabel="Create a new marketplace listing"
      >
        <Plus size={18} color="#FFFFFF" strokeWidth={2.5} />
        <AppText variant="buttonSmall" style={styles.fabText}>
          List Item
        </AppText>
      </ScalePressable>

      {/* Filter Bottom Sheet Modal */}
      <MarketplaceFilterSheet
        visible={isFilterSheetVisible}
        filters={filters}
        onApply={(newFilters) => setFilters(newFilters)}
        onReset={() => setFilters({ sortBy: 'newest' })}
        onClose={() => setIsFilterSheetVisible(false)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  sectionTabsWrapper: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: 8,
    paddingBottom: 4,
    backgroundColor: theme.colors.background,
  },
  sectionTabs: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.sm,
    padding: 3,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  sectionTab: {
    flex: 1,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.xs,
  },
  sectionTabActive: {
    backgroundColor: theme.colors.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  sectionTabText: {
    color: theme.colors.textSecondary,
    fontSize: 11,
  },
  sectionTabTextActive: {
    color: theme.colors.textPrimary,
    fontWeight: '700',
  },
  metaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.screenPadding,
    paddingVertical: 6,
  },
  verifiedHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  activeFilterPills: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: 8,
  },
  quickSortChip: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  quickSortChipActive: {
    backgroundColor: theme.colors.textPrimary,
    borderColor: theme.colors.textPrimary,
  },
  quickSortText: {
    fontSize: 10.5,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  quickSortTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  activeFilterTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: theme.colors.maroonLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.maroon,
  },
  activeFilterTagText: {
    color: theme.colors.maroon,
    fontSize: 10,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  columnWrapper: {
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.screenPadding,
    gap: COLUMN_GAP,
  },
  listContent: {
    paddingTop: theme.spacing.xs,
    paddingBottom: 90,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.huge,
  },
  emptyIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  emptyTitle: {
    marginBottom: 6,
  },
  emptySub: {
    maxWidth: 290,
    lineHeight: 18,
    marginBottom: theme.spacing.lg,
  },
  emptyActions: {
    flexDirection: 'row',
    gap: 10,
  },
  fabWrap: {
    position: 'absolute',
    bottom: 24,
    right: theme.spacing.screenPadding,
    zIndex: 20,
  },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: theme.colors.maroon,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.maroonDark,
    ...theme.shadows.modal,
  },
  fabPressed: {
    opacity: 0.9,
  },
  fabText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
});
