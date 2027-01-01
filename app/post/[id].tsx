import React, { useState, useMemo, useRef } from 'react';
import {
  View,
  Animated,
  StyleSheet,
  ScrollView,
  Image,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  Send,
  MoreHorizontal,
  ShieldCheck,
  AlertCircle,
  X,
  BarChart2,
  CheckCircle2,
} from 'lucide-react-native';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppText } from '../../components/ui/AppText';
import { AppAvatar } from '../../components/ui/AppAvatar';
import { AppBadge } from '../../components/ui/AppBadge';
import { AppCard } from '../../components/ui/AppCard';
import { IconButton } from '../../components/ui/IconButton';
import { LoadingIndicator } from '../../components/ui/LoadingIndicator';
import {
  Reveal,
  AnimatedProgressBar,
  SlidingSegmentedControl,
  CharacterRing,
} from '../../components/motion';
import { MOTION_SPRING, USE_NATIVE_DRIVER } from '../../theme/motion';
import { useUIStore } from '../../store/useUIStore';
import { CommentItem } from '../../features/feed/components/CommentItem';
import {
  usePostDetails,
  usePostComments,
  useLikePost,
  useSavePost,
  useCreateComment,
  useDeleteComment,
  useDeletePost,
  useReportPost,
  useVotePoll,
} from '../../features/feed/hooks/useFeed';
import { theme } from '../../theme';
import { showAlert } from '../../services/dialog';
import { shareContent } from '../../services/share';

export default function PostDetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const postId = id as string;

  const { data: post, isLoading: isPostLoading, error: postError } = usePostDetails(postId);
  const { data: comments = [], isLoading: isCommentsLoading } = usePostComments(postId);

  const likeMutation = useLikePost();
  const saveMutation = useSavePost();
  const createCommentMutation = useCreateComment();
  const deleteCommentMutation = useDeleteComment();
  const deletePostMutation = useDeletePost();
  const reportMutation = useReportPost();
  const votePollMutation = useVotePoll();

  const [commentText, setCommentText] = useState('');
  const [commentSort, setCommentSort] = useState<'newest' | 'top'>('newest');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const likeScale = useRef(new Animated.Value(1)).current;
  const saveScale = useRef(new Animated.Value(1)).current;

  const triggerPop = (anim: Animated.Value) => {
    anim.setValue(0.8);
    Animated.spring(anim, {
      toValue: 1,
      ...MOTION_SPRING.pop,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  };

  const sortedComments = useMemo(() => {
    if (commentSort === 'top') {
      return [...comments].sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0));
    }
    return comments;
  }, [comments, commentSort]);

  const handleReplyTo = (authorName: string) => {
    setReplyingTo(authorName);
    const mention = `@${authorName} `;
    setCommentText((prev) => (prev.startsWith('@') ? prev : `${mention}${prev}`));
    inputRef.current?.focus();
  };

  const handleSendComment = async () => {
    const trimmed = commentText.trim();
    if (!trimmed) return;

    await createCommentMutation.mutateAsync({
      postId,
      content: trimmed,
    });
    setCommentText('');
    setReplyingTo(null);
    useUIStore.getState().showToast('Reply posted', 'success');
  };

  const handleShare = async () => {
    if (!post) return;
    await shareContent({
      title: `${post.author.fullName} on NIU Connect`,
      message: `${post.author.fullName} on NIU Connect: "${post.content.slice(0, 120)}${post.content.length > 120 ? '...' : ''}"`,
    });
  };

  const handleMoreActions = () => {
    if (!post) return;
    if (post.isOwnPost) {
      showAlert('Post Options', 'Manage this post', [
        {
          text: 'Delete Post',
          style: 'destructive',
          onPress: async () => {
            await deletePostMutation.mutateAsync(post.id);
            router.back();
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ]);
    } else {
      showAlert('Report Post', 'Flag this content for campus moderation', [
        {
          text: 'Report Content',
          style: 'destructive',
          onPress: () => {
            reportMutation.mutate({ postId: post.id, reason: 'Reported by user' });
            useUIStore.getState().showToast('Reported for campus moderation', 'info');
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ]);
    }
  };

  if (isPostLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <AppHeader
          title="Discussion"
          serifTitle
          showBack
          onBack={() => router.back()}
        />
        <LoadingIndicator size="small" label="Loading post details..." />
      </View>
    );
  }

  if (postError || !post) {
    return (
      <View style={[styles.container, styles.center]}>
        <AppHeader
          title="Discussion"
          serifTitle
          showBack
          onBack={() => router.back()}
        />
        <AlertCircle size={32} color={theme.colors.error} />
        <AppText variant="bodyMedium" color="primary" style={styles.errorTitle}>
          Discussion Not Found
        </AppText>
        <AppText variant="caption" color="secondary" align="center">
          This post may have been removed or is no longer accessible.
        </AppText>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <AppHeader
        title="Discussion"
        serifTitle
        showBack
        onBack={() => router.back()}
        rightAction={
          <IconButton
            icon={<MoreHorizontal size={20} color={theme.colors.textPrimary} />}
            variant="ghost"
            size="sm"
            onPress={handleMoreActions}
            accessibilityLabel="More post actions"
          />
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 80 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Post Container Card */}
        <Reveal delay={30} distance={10}>
        <AppCard variant="default" padding="lg" style={styles.postCard}>
          {/* Author Header */}
          <View style={styles.authorRow}>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/student/[id]',
                  params: {
                    id: post.author.id,
                    name: post.author.fullName,
                    role: post.author.courseOrBranch,
                    college: post.author.collegeName,
                  },
                })
              }
              style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}
              accessibilityRole="button"
              accessibilityLabel={`View ${post.author.fullName}'s profile`}
            >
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
              <View style={styles.authorMeta}>
                <View style={styles.nameRow}>
                  <AppText variant="bodyMedium" color="primary">
                    {post.author.fullName}
                  </AppText>
                  {post.author.isVerified ? (
                    <ShieldCheck size={14} color={theme.colors.olive} />
                  ) : null}
                </View>
                <AppText variant="caption" color="secondary">
                  {post.author.courseOrBranch} · {post.author.collegeName}
                </AppText>
                <AppText variant="caption" color="muted" style={styles.metaTime}>
                  {post.createdAt} · {post.visibility.toUpperCase()}
                </AppText>
              </View>
            </Pressable>

            {post.category && post.category !== 'all' ? (
              <AppBadge
                label={post.category.replace('-', ' ').toUpperCase()}
                variant={post.category === 'academic' ? 'olive' : 'maroon'}
                size="sm"
              />
            ) : null}
          </View>

          {/* Full Post Text */}
          <AppText variant="bodyLarge" color="primary" style={styles.postBodyText}>
            {post.content}
          </AppText>

          {/* Full Images Display */}
          {post.images && post.images.length > 0 ? (
            <View style={styles.imagesContainer}>
              {post.images.map((img, idx) => (
                <View key={img.id || idx} style={styles.imageWrapper}>
                  <Image
                    source={{ uri: img.url }}
                    style={[
                      styles.postImage,
                      { aspectRatio: img.aspectRatio || 1.5 },
                    ]}
                    resizeMode="cover"
                  />
                </View>
              ))}
            </View>
          ) : null}

          {/* Interactive Campus Poll */}
          {post.poll && post.poll.options.length >= 2 ? (
            <View style={styles.pollCard}>
              <View style={styles.pollHeader}>
                <BarChart2 size={14} color={theme.colors.maroon} />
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
                    onPress={() => votePollMutation.mutate({ postId: post.id, optionId: option.id })}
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
                        {isSelected && <CheckCircle2 size={14} color={theme.colors.maroon} />}
                        <AppText
                          variant={isSelected ? 'bodySmallMedium' : 'bodySmall'}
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

          {/* Interactive Actions Row */}
          <View style={styles.actionsBar}>
            <View style={styles.actionGroup}>
              {/* Like */}
              <Pressable
                onPress={() => {
                  triggerPop(likeScale);
                  likeMutation.mutate(post.id);
                }}
                style={styles.actionButton}
                hitSlop={8}
              >
                <Animated.View style={{ transform: [{ scale: likeScale }] }}>
                  <Heart
                    size={20}
                    color={post.isLiked ? theme.colors.maroon : theme.colors.textSecondary}
                    fill={post.isLiked ? theme.colors.maroon : 'transparent'}
                  />
                </Animated.View>
                <AppText
                  variant="bodySmall"
                  color={post.isLiked ? 'maroon' : 'secondary'}
                >
                  {post.likesCount}
                </AppText>
              </Pressable>

              {/* Comments count */}
              <View style={styles.actionButton}>
                <MessageCircle size={20} color={theme.colors.textSecondary} />
                <AppText variant="bodySmall" color="secondary">
                  {post.commentsCount}
                </AppText>
              </View>
            </View>

            <View style={styles.actionGroup}>
              {/* Save */}
              <Pressable
                onPress={() => {
                  triggerPop(saveScale);
                  saveMutation.mutate(post.id);
                  useUIStore.getState().showToast(
                    post.isSaved ? 'Removed from saved' : 'Saved to bookmarks',
                    'info'
                  );
                }}
                style={styles.actionButton}
                hitSlop={8}
              >
                <Animated.View style={{ transform: [{ scale: saveScale }] }}>
                  <Bookmark
                    size={20}
                    color={post.isSaved ? theme.colors.maroon : theme.colors.textSecondary}
                    fill={post.isSaved ? theme.colors.maroon : 'transparent'}
                  />
                </Animated.View>
              </Pressable>

              {/* Share */}
              <Pressable onPress={handleShare} style={styles.actionButton} hitSlop={8}>
                <Share2 size={20} color={theme.colors.textSecondary} />
              </Pressable>
            </View>
          </View>
        </AppCard>
        </Reveal>

        {/* Comments Section */}
        <View style={styles.commentsSection}>
          <View style={styles.commentsHeaderRow}>
            <AppText variant="captionMedium" color="secondary" style={styles.commentsTitle}>
              REPLIES ({comments.length})
            </AppText>
            {comments.length > 1 && (
              <SlidingSegmentedControl
                options={[
                  { id: 'newest', label: 'Newest' },
                  { id: 'top', label: 'Top' },
                ]}
                selectedId={commentSort}
                onSelect={setCommentSort}
                style={{ width: 148 }}
              />
            )}
          </View>

          {isCommentsLoading ? (
            <LoadingIndicator size="small" label="Loading comments..." />
          ) : sortedComments.length === 0 ? (
            <View style={styles.emptyCommentsBox}>
              <AppText variant="caption" color="muted" align="center">
                No replies yet. Join the dialogue below.
              </AppText>
            </View>
          ) : (
            sortedComments.map((comment, idx) => (
              <Reveal key={comment.id} index={idx} distance={6}>
                <CommentItem
                  comment={comment}
                  onReply={handleReplyTo}
                  onDelete={() =>
                    deleteCommentMutation.mutate({ postId: post.id, commentId: comment.id })
                  }
                />
              </Reveal>
            ))
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Add Comment Dock */}
      <View style={styles.bottomComposerDock}>
        {replyingTo && (
          <View style={styles.replyBanner}>
            <AppText variant="caption" color="secondary">
              Replying to <AppText variant="captionMedium" color="maroon">{replyingTo}</AppText>
            </AppText>
            <Pressable
              onPress={() => setReplyingTo(null)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Cancel reply"
            >
              <X size={14} color={theme.colors.textSecondary} />
            </Pressable>
          </View>
        )}

        <View style={[styles.bottomCommentBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
          <TextInput
            ref={inputRef}
            style={styles.commentInput}
            placeholder={replyingTo ? `Reply to ${replyingTo}…` : 'Write a reply…'}
            placeholderTextColor={theme.colors.textMuted}
            value={commentText}
            onChangeText={setCommentText}
            selectionColor={theme.colors.maroon}
            multiline
            maxLength={300}
          />
          {commentText.length > 0 && (
            <CharacterRing current={commentText.length} max={300} size={22} />
          )}
          <IconButton
            icon={<Send size={16} color={theme.colors.textInverse} />}
            variant="maroon"
            size="sm"
            disabled={!commentText.trim() || createCommentMutation.isPending}
            onPress={handleSendComment}
            accessibilityLabel="Send comment"
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  errorTitle: {
    marginTop: theme.spacing.md,
    marginBottom: 4,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: theme.spacing.sm,
  },
  postCard: {
    marginBottom: theme.spacing.lg,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  authorMeta: {
    marginLeft: theme.spacing.sm,
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaTime: {
    fontSize: 10,
    marginTop: 2,
  },
  postBodyText: {
    lineHeight: 24,
    marginBottom: theme.spacing.md,
  },
  imagesContainer: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  imageWrapper: {
    borderRadius: theme.radius.md,
    overflow: 'hidden',
    backgroundColor: theme.colors.surface,
  },
  postImage: {
    width: '100%',
  },
  actionsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderSubtle,
  },
  actionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.lg,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  commentsSection: {
    marginBottom: theme.spacing.xl,
  },
  commentsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  commentsTitle: {
    fontSize: 11,
    letterSpacing: theme.letterSpacing.wide,
  },
  sortPillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sortPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  sortPillActive: {
    backgroundColor: theme.colors.maroon,
    borderColor: theme.colors.maroon,
  },
  sortPillText: {
    fontSize: 11,
    color: theme.colors.textSecondary,
  },
  sortPillTextActive: {
    fontSize: 11,
    color: theme.colors.textInverse,
  },
  emptyCommentsBox: {
    paddingVertical: theme.spacing.xl,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  bottomComposerDock: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: theme.colors.card,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  replyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.screenPadding,
    paddingVertical: 6,
    backgroundColor: theme.colors.maroonLight,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border,
  },
  bottomCommentBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: 8,
    gap: 8,
  },
  commentInput: {
    flex: 1,
    minHeight: 38,
    maxHeight: 100,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.full,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 8,
    color: theme.colors.textPrimary,
    fontFamily: theme.fontFamilies.sans.regular,
    fontSize: 14,
  },
  pollCard: {
    marginBottom: theme.spacing.md,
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
    minHeight: 38,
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
    fontSize: 12,
  },
  pollPctSelected: {
    color: theme.colors.maroon,
    fontSize: 12,
  },
  pollFooter: {
    fontSize: 11,
    marginTop: 2,
  },
});
