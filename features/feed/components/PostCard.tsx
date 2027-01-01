import React, { useState, useRef } from 'react';
import {
  View,
  Animated,
  StyleSheet,
  Pressable,
  Image,
} from 'react-native';
import { MoreHorizontal, ShieldCheck, CheckCircle2, BarChart2, Heart } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { AppCard } from '../../../components/ui/AppCard';
import { AppAvatar } from '../../../components/ui/AppAvatar';
import { AppBadge } from '../../../components/ui/AppBadge';
import { IconButton } from '../../../components/ui/IconButton';
import { AnimatedProgressBar } from '../../../components/motion';
import { PostActions } from './PostActions';
import { Post } from '../types';
import { theme } from '../../../theme';
import { MOTION_SPRING, USE_NATIVE_DRIVER } from '../../../theme/motion';
import { showAlert } from '../../../services/dialog';
import { shareContent } from '../../../services/share';

export interface PostCardProps {
  post: Post;
  onPress: () => void;
  onPressAuthor?: () => void;
  onLike: () => void;
  onSave: () => void;
  onDelete?: () => void;
  onReport?: (reason: string) => void;
  onVotePoll?: (optionId: string) => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  academic: 'Academic',
  'campus-life': 'Campus',
  research: 'Research',
  events: 'Event',
  clubs: 'Society',
};

export const PostCard: React.FC<PostCardProps> = ({
  post,
  onPress,
  onPressAuthor,
  onLike,
  onSave,
  onDelete,
  onReport,
  onVotePoll,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const lastTapRef = useRef<number>(0);
  const burstScale = useRef(new Animated.Value(0)).current;
  const burstOpacity = useRef(new Animated.Value(0)).current;

  const triggerHeartBurst = () => {
    if (!post.isLiked) {
      onLike();
    }
    burstScale.setValue(0.45);
    burstOpacity.setValue(1);
    Animated.sequence([
      Animated.spring(burstScale, {
        toValue: 1.08,
        ...MOTION_SPRING.pop,
      }),
      Animated.timing(burstOpacity, {
        toValue: 0,
        duration: 240,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  };

  const handleCardPress = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      lastTapRef.current = 0;
      triggerHeartBurst();
      return;
    }
    lastTapRef.current = now;
    onPress();
  };

  const images = post.images || [];
  const hasImages = images.length > 0;
  const isTextLong = post.content.length > 130 || post.content.includes('\n\n');

  const handleShare = async () => {
    await shareContent({
      title: `${post.author.fullName} on NIU Connect`,
      message: `${post.author.fullName} on NIU Connect: "${post.content.slice(0, 120)}${post.content.length > 120 ? '...' : ''}"`,
    });
  };

  const handleMorePress = () => {
    if (post.isOwnPost) {
      showAlert('Post Options', 'Manage your published post', [
        {
          text: 'Delete Post',
          style: 'destructive',
          onPress: onDelete,
        },
        { text: 'Cancel', style: 'cancel' },
      ]);
    } else {
      showAlert('Report Post', 'Flag this content for campus review', [
        {
          text: 'Inappropriate Content',
          style: 'destructive',
          onPress: () => onReport?.('Inappropriate content'),
        },
        {
          text: 'Misleading Academic Info',
          onPress: () => onReport?.('Misleading academic info'),
        },
        { text: 'Cancel', style: 'cancel' },
      ]);
    }
  };

  return (
    <AppCard variant="default" padding="md" style={styles.card}>
      {/* Header: Author Info & More Action */}
      <View style={styles.headerRow}>
        <Pressable style={styles.authorGroup} onPress={onPressAuthor || onPress}>
          <AppAvatar
            name={post.author.fullName}
            size="md"
            style={{
              backgroundColor:
                post.author.avatarPreset === 'olive'
                  ? theme.colors.olive
                  : theme.colors.maroon,
            }}
          />
          <View style={styles.authorTextCol}>
            <View style={styles.nameRow}>
              <AppText variant="bodySmallMedium" color="primary" numberOfLines={1}>
                {post.author.fullName}
              </AppText>
              {post.author.isVerified ? (
                <ShieldCheck size={13} color={theme.colors.olive} />
              ) : null}
            </View>
            <AppText variant="caption" color="secondary" numberOfLines={1}>
              {post.author.courseOrBranch} · {post.createdAt}
            </AppText>
          </View>
        </Pressable>

        <View style={styles.headerRight}>
          {post.category && post.category !== 'all' ? (
            <AppBadge
              label={CATEGORY_LABELS[post.category] || post.category}
              variant={post.category === 'academic' ? 'olive' : 'maroon'}
              size="sm"
            />
          ) : null}

          <IconButton
            icon={
              <MoreHorizontal
                size={18}
                color={theme.colors.textMuted}
                strokeWidth={theme.icons.strokeWidth.default}
              />
            }
            variant="ghost"
            size="sm"
            onPress={handleMorePress}
            accessibilityLabel="More post actions"
          />
        </View>
      </View>

      {/* Post Text Body (supports double-tap to like) */}
      <Pressable onPress={handleCardPress} style={styles.bodyPressable}>
        <AppText
          variant="body"
          color="primary"
          numberOfLines={isExpanded ? undefined : 3}
          style={styles.contentText}
        >
          {post.content}
        </AppText>
      </Pressable>

      {/* Show more/less toggle button if text is long */}
      {isTextLong && (
        <Pressable
          onPress={() => setIsExpanded(!isExpanded)}
          hitSlop={6}
          style={styles.expandButton}
        >
          <AppText variant="captionMedium" style={styles.expandText}>
            {isExpanded ? 'Show less' : 'Read more'}
          </AppText>
        </Pressable>
      )}

      {/* Image Gallery */}
      {hasImages ? (
        <View style={styles.imageContainer}>
          {images.length === 1 ? (
            <Pressable onPress={handleCardPress}>
              <Image
                source={{ uri: images[0].url }}
                style={[
                  styles.singleImage,
                  { aspectRatio: images[0].aspectRatio || 1.5 },
                ]}
                resizeMode="cover"
              />
            </Pressable>
          ) : (
            <View style={styles.multiImageGrid}>
              {images.slice(0, 2).map((img, idx) => (
                <Pressable
                  key={img.id || idx}
                  onPress={handleCardPress}
                  style={styles.halfImageWrapper}
                >
                  <Image
                    source={{ uri: img.url }}
                    style={styles.gridImage}
                    resizeMode="cover"
                  />
                </Pressable>
              ))}
            </View>
          )}

          {/* Double-tap floating heart burst */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.heartBurstOverlay,
              {
                opacity: burstOpacity,
                transform: [{ scale: burstScale }],
              },
            ]}
          >
            <View style={styles.heartBurstPill}>
              <Heart size={26} color="#FFFFFF" fill="#FFFFFF" />
            </View>
          </Animated.View>
        </View>
      ) : null}

      {/* Interactive Campus Poll */}
      {post.poll && post.poll.options.length >= 2 ? (
        <View style={styles.pollCard}>
          <View style={styles.pollHeader}>
            <BarChart2 size={13} color={theme.colors.maroon} />
            <AppText variant="captionMedium" style={styles.pollKicker}>
              CAMPUS POLL
            </AppText>
          </View>
          {post.poll.options.map((option) => {
            const total = post.poll?.totalVotes || 0;
            const pct = total > 0 ? Math.round((option.votes / total) * 100) : 0;
            const isSelected = post.poll?.selectedOptionId === option.id;
            const hasVoted = Boolean(post.poll?.selectedOptionId);

            return (
              <Pressable
                key={option.id}
                onPress={() => onVotePoll?.(option.id)}
                style={[styles.pollOption, isSelected && styles.pollOptionSelected]}
                accessibilityRole="button"
                accessibilityLabel={`Vote for ${option.label}`}
              >
                {hasVoted && (
                  <View style={styles.pollFillWrap} pointerEvents="none">
                    <AnimatedProgressBar
                      percent={pct}
                      height={44}
                      borderRadius={0}
                      trackColor="transparent"
                      fillColor={
                        isSelected
                          ? 'rgba(100, 20, 38, 0.14)'
                          : 'rgba(130, 121, 107, 0.09)'
                      }
                      delay={30}
                    />
                  </View>
                )}
                <View style={styles.pollOptionContent}>
                  <View style={styles.pollLabelRow}>
                    {isSelected && <CheckCircle2 size={13} color={theme.colors.maroon} />}
                    <AppText
                      variant={isSelected ? 'captionMedium' : 'caption'}
                      color="primary"
                      style={{ flex: 1 }}
                    >
                      {option.label}
                    </AppText>
                  </View>
                  {hasVoted && (
                    <AppText
                      variant="captionMedium"
                      style={isSelected ? styles.pollPctSelected : styles.pollPct}
                    >
                      {pct}%
                    </AppText>
                  )}
                </View>
              </Pressable>
            );
          })}
          <AppText variant="caption" color="muted" style={styles.pollFooter}>
            {post.poll.totalVotes} campus {post.poll.totalVotes === 1 ? 'vote' : 'votes'}
            {post.poll.selectedOptionId ? ' · Tap another option to switch' : ' · Tap to vote'}
          </AppText>
        </View>
      ) : null}

      {/* Interactive Actions Footer */}
      <PostActions
        likesCount={post.likesCount}
        commentsCount={post.commentsCount}
        isLiked={post.isLiked}
        isSaved={post.isSaved}
        onLike={onLike}
        onComment={onPress}
        onSave={onSave}
        onShare={handleShare}
      />
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing.md,
    borderRadius: theme.radius.card,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  authorGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  authorTextCol: {
    marginLeft: theme.spacing.sm,
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bodyPressable: {
    marginVertical: 4,
  },
  contentText: {
    lineHeight: 21,
  },
  expandButton: {
    alignSelf: 'flex-start',
    marginBottom: theme.spacing.xs,
    marginTop: 2,
  },
  expandText: {
    color: theme.colors.maroon,
  },
  imageContainer: {
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
    borderRadius: theme.radius.md,
    overflow: 'hidden',
    backgroundColor: theme.colors.surface,
    position: 'relative',
  },
  heartBurstOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartBurstPill: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(100, 20, 38, 0.88)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  singleImage: {
    width: '100%',
    maxHeight: 280,
  },
  multiImageGrid: {
    flexDirection: 'row',
    gap: 4,
    height: 180,
  },
  halfImageWrapper: {
    flex: 1,
    height: '100%',
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  pollCard: {
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 12,
    gap: 8,
  },
  pollHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pollKicker: {
    color: theme.colors.maroon,
    fontSize: 10.5,
    letterSpacing: 0.8,
  },
  pollOption: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    minHeight: 36,
    justifyContent: 'center',
  },
  pollOptionSelected: {
    borderColor: theme.colors.maroon,
  },
  pollFillWrap: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
  },
  pollOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 8,
  },
  pollLabelRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pollPct: {
    color: theme.colors.textSecondary,
    fontSize: 11.5,
  },
  pollPctSelected: {
    color: theme.colors.maroon,
    fontSize: 11.5,
  },
  pollFooter: {
    fontSize: 11,
    marginTop: 2,
  },
});
