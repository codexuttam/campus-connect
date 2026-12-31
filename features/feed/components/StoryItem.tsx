import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText } from '../../../components/ui/AppText';
import { AppAvatar } from '../../../components/ui/AppAvatar';
import { ScalePressable } from '../../../components/motion';
import { Story } from '../types';
import { theme } from '../../../theme';

export interface StoryItemProps {
  story: Story;
  onPress: () => void;
}

export const StoryItem: React.FC<StoryItemProps> = ({ story, onPress }) => {
  const isViewed = story.isViewed;

  return (
    <ScalePressable
      onPress={onPress}
      pressedScale={0.93}
      contentStyle={styles.container}
      accessibilityRole="button"
      accessibilityLabel={`View story from ${story.author.fullName}`}
    >
      <View
        style={[
          styles.avatarRing,
          isViewed ? styles.avatarRingViewed : styles.avatarRingUnviewed,
        ]}
      >
        <AppAvatar
          name={story.author.fullName}
          size="md"
          style={{ backgroundColor: story.bgColor || theme.colors.maroon }}
        />
      </View>
      <AppText
        variant="caption"
        color={isViewed ? 'muted' : 'primary'}
        numberOfLines={1}
        align="center"
        style={styles.authorName}
      >
        {story.author.fullName.split(' ')[0]}
      </AppText>
    </ScalePressable>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: 66,
  },
  avatarRing: {
    width: 54,
    height: 54,
    borderRadius: theme.radius.full,
    padding: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.card,
  },
  avatarRingUnviewed: {
    borderWidth: 2,
    borderColor: theme.colors.maroon,
  },
  avatarRingViewed: {
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    opacity: 0.78,
  },
  authorName: {
    marginTop: 5,
    width: '100%',
    fontSize: 10.5,
    fontFamily: theme.fontFamilies.sans.medium,
  },
});
