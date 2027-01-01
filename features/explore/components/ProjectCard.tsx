import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Pressable, Image } from 'react-native';
import { Bookmark, Users, ArrowUpRight } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { AppCard } from '../../../components/ui/AppCard';
import { AppBadge } from '../../../components/ui/AppBadge';
import { Project } from '../types';
import { theme } from '../../../theme';
import { MOTION_SPRING } from '../../../theme/motion';

export interface ProjectCardProps {
  project: Project;
  onPress: () => void;
  onBookmark: () => void;
  compact?: boolean;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onPress,
  onBookmark,
  compact = false,
}) => {
  const saveScale = useRef(new Animated.Value(1)).current;
  const prevSaved = useRef(project.isBookmarked);

  useEffect(() => {
    if (project.isBookmarked && !prevSaved.current) {
      saveScale.setValue(0.72);
      Animated.spring(saveScale, {
        toValue: 1,
        ...MOTION_SPRING.pop,
      }).start();
    }
    prevSaved.current = project.isBookmarked;
  }, [project.isBookmarked, saveScale]);

  return (
    <AppCard
      variant="default"
      padding="none"
      onPress={onPress}
      style={[styles.card, compact && styles.compactCard]}
    >
      {/* Project Thumbnail Image */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: project.thumbnail }}
          style={[styles.thumbnail, compact && styles.compactThumbnail]}
          resizeMode="cover"
        />
        <View style={styles.categoryBadge}>
          <AppBadge label={project.category} variant="maroon" size="sm" />
        </View>

        {project.isSeekingTeammates && (
          <View style={styles.seekingBadge}>
            <AppBadge label="Open Roles" variant="olive" size="sm" live />
          </View>
        )}
      </View>

      {/* Card Content Details */}
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <View style={styles.titleCol}>
            <AppText variant="bodyLarge" serif color="primary" numberOfLines={1}>
              {project.title}
            </AppText>
            <AppText variant="caption" color="secondary" numberOfLines={1} style={styles.creatorText}>
              {project.creator.fullName}
            </AppText>
          </View>

          <Pressable
            onPress={onBookmark}
            hitSlop={8}
            style={styles.bookmarkBtn}
            accessibilityRole="button"
            accessibilityLabel={project.isBookmarked ? 'Remove bookmark' : 'Bookmark project'}
          >
            <Animated.View style={{ transform: [{ scale: saveScale }] }}>
              <Bookmark
                size={17}
                color={project.isBookmarked ? theme.colors.maroon : theme.colors.textMuted}
                fill={project.isBookmarked ? theme.colors.maroon : 'transparent'}
              />
            </Animated.View>
          </Pressable>
        </View>

        <AppText variant="bodySmall" color="secondary" numberOfLines={2} style={styles.desc}>
          {project.description}
        </AppText>

        {/* Technologies Badges */}
        <View style={styles.techRow}>
          {project.technologies.slice(0, 3).map((tech, idx) => (
            <AppBadge key={idx} label={tech} variant="neutral" size="sm" />
          ))}
          {project.technologies.length > 3 ? (
            <AppText variant="caption" color="muted" style={styles.moreTechText}>
              +{project.technologies.length - 3}
            </AppText>
          ) : null}
        </View>

        {/* Minimal Footer: Roster Ratio + Arrow */}
        <View style={styles.footerRow}>
          <View style={styles.teamSizeRow}>
            <Users size={12.5} color={theme.colors.textSecondary} />
            <AppText variant="caption" color="secondary">
              {project.teamSize}/{project.maxTeamSize} members
            </AppText>
          </View>

          <ArrowUpRight size={15} color={theme.colors.maroon} />
        </View>
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing.md,
    borderRadius: theme.radius.card,
    overflow: 'hidden',
  },
  compactCard: {
    width: 256,
    marginRight: 12,
    marginBottom: 0,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    backgroundColor: theme.colors.surface,
  },
  thumbnail: {
    width: '100%',
    height: 136,
  },
  compactThumbnail: {
    height: 116,
  },
  categoryBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
  },
  seekingBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
  },
  content: {
    padding: theme.spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  titleCol: {
    flex: 1,
    marginRight: theme.spacing.xs,
  },
  bookmarkBtn: {
    padding: 4,
  },
  creatorText: {
    fontSize: 11,
    marginTop: 1,
  },
  desc: {
    lineHeight: 18,
    marginBottom: theme.spacing.sm,
  },
  techRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: theme.spacing.sm,
  },
  moreTechText: {
    fontSize: 11,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.borderSubtle,
    paddingTop: theme.spacing.xs,
  },
  teamSizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
});
