import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import {
  SlidingSegmentedControl,
  AnimatedChip,
} from '../../../components/motion';
import { PostCategory } from '../types';
import { theme } from '../../../theme';

export interface FeedFilterProps {
  activeTab: 'for-you' | 'following';
  onTabChange: (tab: 'for-you' | 'following') => void;
  activeCategory: PostCategory;
  onCategoryChange: (category: PostCategory) => void;
}

const CATEGORIES: { id: PostCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'academic', label: 'Academic' },
  { id: 'campus-life', label: 'Campus' },
  { id: 'research', label: 'Research' },
  { id: 'events', label: 'Events' },
  { id: 'clubs', label: 'Societies' },
];

export const FeedFilter: React.FC<FeedFilterProps> = ({
  activeTab,
  onTabChange,
  activeCategory,
  onCategoryChange,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.segmentWrap}>
        <SlidingSegmentedControl
          selectedId={activeTab}
          onSelect={onTabChange}
          options={[
            { id: 'for-you', label: 'For You' },
            { id: 'following', label: 'Following' },
          ]}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesScroll}
      >
        {CATEGORIES.map((cat) => (
          <AnimatedChip
            key={cat.id}
            label={cat.label}
            compact
            selected={activeCategory === cat.id}
            onPress={() => onCategoryChange(cat.id)}
          />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderSubtle,
    paddingTop: 4,
    paddingBottom: theme.spacing.sm,
  },
  segmentWrap: {
    paddingHorizontal: theme.spacing.screenPadding,
    marginBottom: theme.spacing.sm,
  },
  categoriesScroll: {
    paddingHorizontal: theme.spacing.screenPadding,
    gap: 7,
    alignItems: 'center',
  },
});
