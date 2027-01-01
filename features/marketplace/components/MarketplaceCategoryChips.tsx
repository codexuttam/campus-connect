import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AnimatedChip } from '../../../components/motion';
import { MarketplaceCategory } from '../types';
import { CATEGORY_ITEMS } from '../utils/formatters';
import { theme } from '../../../theme';

export interface MarketplaceCategoryChipsProps {
  selectedCategory: MarketplaceCategory;
  onSelectCategory: (category: MarketplaceCategory) => void;
}

export const MarketplaceCategoryChips: React.FC<MarketplaceCategoryChipsProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {CATEGORY_ITEMS.map((item) => (
          <AnimatedChip
            key={item.id}
            label={item.label}
            selected={selectedCategory === item.id}
            onPress={() => onSelectCategory(item.id)}
          />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderSubtle,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.screenPadding,
    gap: 8,
  },
});
