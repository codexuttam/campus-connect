import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Users, FolderGit2, Compass, Layers, ShoppingBag } from 'lucide-react-native';
import { AnimatedChip } from '../../../components/motion';
import { ExploreCategory } from '../types';
import { theme } from '../../../theme';

export interface CategoryFilterProps {
  selectedCategory: ExploreCategory;
  onSelectCategory: (category: ExploreCategory) => void;
}

const CATEGORIES: { id: ExploreCategory; label: string; icon: any }[] = [
  { id: 'all', label: 'All', icon: Layers },
  { id: 'marketplace', label: 'Books', icon: ShoppingBag },
  { id: 'people', label: 'Scholars', icon: Users },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'communities', label: 'Societies', icon: Compass },
];

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          const Icon = cat.icon;

          return (
            <AnimatedChip
              key={cat.id}
              label={cat.label}
              selected={isSelected}
              onPress={() => onSelectCategory(cat.id)}
              leadingIcon={
                <Icon
                  size={13}
                  color={isSelected ? '#FFFFFF' : theme.colors.textSecondary}
                  strokeWidth={theme.icons.strokeWidth.default}
                />
              }
            />
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.screenPadding,
    gap: 8,
    alignItems: 'center',
  },
});
