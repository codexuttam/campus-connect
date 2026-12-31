import React from 'react';
import { View, StyleSheet } from 'react-native';
import { theme } from '../../../theme';
import { ShimmerBlock } from '../../../components/motion';

export interface MarketplaceProductSkeletonGridProps {
  cardWidth: number;
  count?: number;
}

export const MarketplaceProductSkeletonGrid: React.FC<
  MarketplaceProductSkeletonGridProps
> = ({ cardWidth, count = 6 }) => {
  const items = Array.from({ length: count }, (_, idx) => idx);

  return (
    <View style={styles.grid}>
      {items.map((idx) => (
        <View key={idx} style={[styles.card, { width: cardWidth }]}>
          <ShimmerBlock aspectRatio={1} borderRadius={0} />
          <View style={styles.details}>
            <ShimmerBlock width="38%" height={14} borderRadius={4} />
            <ShimmerBlock width="88%" height={11} borderRadius={4} />
            <ShimmerBlock width="62%" height={11} borderRadius={4} />
            <ShimmerBlock width={54} height={16} borderRadius={theme.radius.sm} style={{ marginTop: 2 }} />
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: theme.spacing.sm,
    gap: 12,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
    marginBottom: 14,
  },
  details: {
    padding: 10,
    gap: 6,
  },
});
