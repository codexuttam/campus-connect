import React, { useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Trash2, Heart, CornerUpLeft } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { AppAvatar } from '../../../components/ui/AppAvatar';
import { IconButton } from '../../../components/ui/IconButton';
import { Comment } from '../types';
import { theme } from '../../../theme';

export interface CommentItemProps {
  comment: Comment;
  onDelete?: () => void;
  onReply?: (authorName: string) => void;
}

export const CommentItem: React.FC<CommentItemProps> = ({ comment, onDelete, onReply }) => {
  const [isLiked, setIsLiked] = useState(Boolean(comment.isLiked));
  const [likesCount, setLikesCount] = useState(comment.likesCount || 0);

  const handleToggleLike = () => {
    setIsLiked((prev) => {
      const next = !prev;
      setLikesCount((c) => (next ? c + 1 : Math.max(0, c - 1)));
      return next;
    });
  };

  return (
    <View style={styles.container}>
      <AppAvatar
        name={comment.author.fullName}
        size="sm"
        style={{
          backgroundColor:
            comment.author.avatarPreset === 'olive'
              ? theme.colors.olive
              : theme.colors.maroon,
        }}
      />

      <View style={styles.bubble}>
        <View style={styles.bubbleHeader}>
          <View style={styles.authorRow}>
            <AppText variant="captionMedium" color="primary">
              {comment.author.fullName}
            </AppText>
            <AppText variant="caption" color="muted" style={styles.timeText}>
              · {comment.createdAt}
            </AppText>
          </View>

          {comment.isOwnComment && onDelete ? (
            <IconButton
              icon={<Trash2 size={13} color={theme.colors.error} />}
              variant="ghost"
              size="sm"
              onPress={onDelete}
              accessibilityLabel="Delete your comment"
            />
          ) : null}
        </View>

        <AppText variant="bodySmall" color="primary" style={styles.commentContent}>
          {comment.content}
        </AppText>

        <View style={styles.commentFooter}>
          <Pressable
            onPress={handleToggleLike}
            hitSlop={6}
            style={styles.likePill}
            accessibilityRole="button"
            accessibilityLabel={isLiked ? 'Unlike comment' : 'Like comment'}
          >
            <Heart
              size={12}
              color={isLiked ? theme.colors.maroon : theme.colors.textMuted}
              fill={isLiked ? theme.colors.maroon : 'transparent'}
            />
            <AppText
              variant="caption"
              style={[styles.likeCount, isLiked && styles.likeCountActive]}
            >
              {likesCount > 0 ? likesCount : 'Like'}
            </AppText>
          </Pressable>

          {onReply && (
            <Pressable
              onPress={() => onReply(comment.author.fullName)}
              hitSlop={6}
              style={styles.likePill}
              accessibilityRole="button"
              accessibilityLabel={`Reply to ${comment.author.fullName}`}
            >
              <CornerUpLeft size={12} color={theme.colors.textMuted} />
              <AppText variant="caption" style={styles.likeCount}>
                Reply
              </AppText>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  bubble: {
    flex: 1,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  bubbleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    fontSize: 10,
  },
  commentContent: {
    lineHeight: 18,
  },
  commentFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  likePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.background,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  likeCount: {
    fontSize: 10.5,
    color: theme.colors.textSecondary,
  },
  likeCountActive: {
    color: theme.colors.maroon,
    fontWeight: '600',
  },
});
