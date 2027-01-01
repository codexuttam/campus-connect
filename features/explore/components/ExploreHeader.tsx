import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Search, SlidersHorizontal } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { IconButton } from '../../../components/ui/IconButton';
import { ScalePressable, KineticPulseDot } from '../../../components/motion';
import { theme } from '../../../theme';

export interface ExploreHeaderProps {
  onSearchPress: () => void;
  onFilterPress: () => void;
  hasActiveFilters?: boolean;
}

export const ExploreHeader: React.FC<ExploreHeaderProps> = ({
  onSearchPress,
  onFilterPress,
  hasActiveFilters = false,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 12) }]}>
      <View style={styles.topRow}>
        <View>
          <AppText variant="captionMedium" color="secondary" style={styles.kicker}>
            NIU DIRECTORY
          </AppText>
          <AppText variant="h1" serif color="primary" style={styles.title}>
            Explore
          </AppText>
        </View>

        <View style={styles.filterWrapper}>
          <IconButton
            icon={
              <SlidersHorizontal
                size={theme.icons.sizes.header}
                color={hasActiveFilters ? '#FFFFFF' : theme.colors.textPrimary}
                strokeWidth={theme.icons.strokeWidth.default}
              />
            }
            variant={hasActiveFilters ? 'maroon' : 'surface'}
            size="sm"
            onPress={onFilterPress}
            accessibilityLabel="Filter discovery options"
          />
          {hasActiveFilters ? (
            <View style={styles.filterDot}>
              <KineticPulseDot size={5} color={theme.colors.maroon} />
            </View>
          ) : null}
        </View>
      </View>

      {/* Tactile Search Trigger Bar */}
      <ScalePressable
        onPress={onSearchPress}
        pressedScale={0.985}
        contentStyle={styles.searchBar}
        accessibilityRole="search"
        accessibilityLabel="Search scholars, labs, books, societies"
      >
        <Search
          size={17}
          color={theme.colors.textMuted}
          strokeWidth={theme.icons.strokeWidth.default}
        />
        <AppText variant="bodySmall" color="muted" style={styles.placeholderText} numberOfLines={1}>
          Scholars, labs, books, societies…
        </AppText>
        <View style={styles.kbdBadge}>
          <AppText variant="caption" color="secondary" style={styles.kbdText}>
            ⌘K
          </AppText>
        </View>
      </ScalePressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.spacing.screenPadding,
    paddingBottom: theme.spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderSubtle,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  kicker: {
    letterSpacing: theme.letterSpacing.wider,
    marginBottom: 1,
    fontSize: 10.5,
  },
  title: {
    letterSpacing: -0.5,
  },
  filterWrapper: {
    position: 'relative',
  },
  filterDot: {
    position: 'absolute',
    top: -2,
    right: -2,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing.md,
    height: 42,
  },
  placeholderText: {
    flex: 1,
  },
  kbdBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: theme.colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  kbdText: {
    fontSize: 10,
    fontFamily: theme.fontFamilies.sans.semiBold,
  },
});
