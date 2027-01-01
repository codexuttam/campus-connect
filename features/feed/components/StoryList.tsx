import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Plus } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { AppAvatar } from '../../../components/ui/AppAvatar';
import { ScalePressable, Reveal } from '../../../components/motion';
import { StoryItem } from './StoryItem';
import { Story } from '../types';
import { theme } from '../../../theme';

export interface StoryListProps {
  stories: Story[];
  onSelectStory: (index: number) => void;
  onAddStoryPress?: () => void;
  currentUserName?: string;
}

export const StoryList: React.FC<StoryListProps> = ({
  stories,
  onSelectStory,
  onAddStoryPress,
  currentUserName = 'You',
}) => {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Minimal Add Story Tile */}
        <ScalePressable
          onPress={onAddStoryPress}
          pressedScale={0.93}
          contentStyle={styles.addStoryItem}
          accessibilityRole="button"
          accessibilityLabel="Post a campus update"
        >
          <View style={styles.addAvatarContainer}>
            <AppAvatar name={currentUserName} size="md" />
            <View style={styles.plusBadge}>
              <Plus size={10} color={theme.colors.textInverse} strokeWidth={3} />
            </View>
          </View>
          <AppText variant="caption" color="primary" numberOfLines={1} style={styles.addLabel}>
            You
          </AppText>
        </ScalePressable>

        {/* Staggered Stories Strip */}
        {stories.map((story, index) => (
          <Reveal key={story.id} index={index} delay={20 + index * 35} distance={6}>
            <StoryItem
              story={story}
              onPress={() => onSelectStory(index)}
            />
          </Reveal>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderSubtle,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.screenPadding,
    gap: 12,
    alignItems: 'center',
  },
  addStoryItem: {
    alignItems: 'center',
    width: 66,
  },
  addAvatarContainer: {
    position: 'relative',
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 17,
    height: 17,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.maroon,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: theme.colors.background,
  },
  addLabel: {
    marginTop: 5,
    fontSize: 10.5,
    fontFamily: theme.fontFamilies.sans.medium,
  },
});
