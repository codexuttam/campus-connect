import React from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Bookmark } from 'lucide-react-native';
import { ScreenContainer } from '../../../components/common/ScreenContainer';
import { AppHeader } from '../../../components/ui/AppHeader';
import { LoadingIndicator } from '../../../components/ui/LoadingIndicator';
import { AppText } from '../../../components/ui/AppText';
import { AppButton } from '../../../components/ui/AppButton';
import { Reveal } from '../../../components/motion';
import { MarketplaceProductCard } from '../components/MarketplaceProductCard';
import { MarketplaceProductSkeletonGrid } from '../components/MarketplaceProductSkeleton';
import { useSavedListings, useToggleSaveListing } from '../hooks/useMarketplace';
import { MarketplaceListing } from '../types';
import { theme } from '../../../theme';

const COLUMN_GAP = 12;
const PADDING = theme.spacing.screenPadding;

export const SavedListingsScreen: React.FC = () => {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.max(135, (screenWidth - PADDING * 2 - COLUMN_GAP) / 2);

  const {
    data: savedListings = [],
    isLoading,
    isRefetching,
    refetch,
  } = useSavedListings();

  const toggleSaveMutation = useToggleSaveListing();
  const availableCount = savedListings.filter((l) => l.status === 'active').length;
  const soldCount = savedListings.filter((l) => l.status === 'sold').length;

  const renderItem = ({ item, index }: { item: MarketplaceListing; index: number }) => (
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
      <AppHeader
        title="Saved Listings"
        serifTitle
        borderBottom
        showBack
        onBack={() => router.back()}
      />

      {isLoading ? (
        <MarketplaceProductSkeletonGrid cardWidth={cardWidth} count={4} />
      ) : (
        <FlatList
          data={savedListings}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            savedListings.length > 0 ? (
              <View style={styles.summaryBar}>
                <AppText variant="captionMedium" color="primary">
                  {savedListings.length} Saved {savedListings.length === 1 ? 'Item' : 'Items'}
                </AppText>
                <AppText variant="caption" color="secondary">
                  {availableCount} available{soldCount > 0 ? ` · ${soldCount} sold` : ''}
                </AppText>
              </View>
            ) : undefined
          }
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
                <Bookmark size={36} color={theme.colors.textSecondary} strokeWidth={1.6} />
              </View>
              <AppText variant="h3" serif color="primary" align="center" style={styles.emptyTitle}>
                No saved items yet
              </AppText>
              <AppText variant="bodySmall" color="secondary" align="center" style={styles.emptySub}>
                When you bookmark textbooks, gadgets, or dorm essentials, they will be kept here for quick access.
              </AppText>
              <AppButton
                variant="primary"
                title="Explore NIU Book Exchange"
                onPress={() => router.push('/marketplace')}
                size="sm"
              />
            </View>
          }
        />
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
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
    paddingTop: theme.spacing.md,
    paddingBottom: 40,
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
  summaryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: theme.spacing.screenPadding,
    marginBottom: 12,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});
