import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Pressable } from 'react-native';
import { UserPlus, UserCheck, ShieldCheck, Heart } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { AppCard } from '../../../components/ui/AppCard';
import { AppAvatar } from '../../../components/ui/AppAvatar';
import { AppBadge } from '../../../components/ui/AppBadge';
import { AppButton } from '../../../components/ui/AppButton';
import { useUIStore } from '../../../store/useUIStore';
import { StudentProfile } from '../types';
import { theme } from '../../../theme';
import { MOTION_SPRING } from '../../../theme/motion';

export interface StudentDiscoveryCardProps {
  student: StudentProfile;
  onPress: () => void;
  onToggleConnect: () => void;
  onToggleFollow?: () => void;
  compact?: boolean;
}

export const StudentDiscoveryCard: React.FC<StudentDiscoveryCardProps> = ({
  student,
  onPress,
  onToggleConnect,
  onToggleFollow,
  compact = false,
}) => {
  const isConnected = student.connectionStatus === 'connected';
  const isPending = student.connectionStatus === 'pending';
  const heartScale = useRef(new Animated.Value(1)).current;
  const prevFollow = useRef(student.isFollowing);

  useEffect(() => {
    if (student.isFollowing && !prevFollow.current) {
      heartScale.setValue(0.7);
      Animated.spring(heartScale, {
        toValue: 1,
        ...MOTION_SPRING.pop,
      }).start();
    }
    prevFollow.current = student.isFollowing;
  }, [student.isFollowing, heartScale]);

  return (
    <AppCard
      variant="default"
      padding="md"
      onPress={onPress}
      style={[styles.card, compact && styles.compactCard]}
    >
      {/* Top Row: Avatar & Scholar Info */}
      <View style={styles.topRow}>
        <View style={styles.avatarGroup}>
          <AppAvatar
            name={student.user.fullName}
            size="md"
            style={{
              backgroundColor:
                student.user.avatarPreset === 'olive'
                  ? theme.colors.olive
                  : theme.colors.maroon,
            }}
          />
          <View style={styles.textGroup}>
            <View style={styles.nameRow}>
              <AppText variant="bodySmallMedium" color="primary" numberOfLines={1}>
                {student.user.fullName}
              </AppText>
              {student.user.isVerified ? (
                <ShieldCheck size={13} color={theme.colors.olive} />
              ) : null}
            </View>
            <AppText variant="caption" color="secondary" numberOfLines={1}>
              {student.user.courseOrBranch}
              {student.user.graduationYear ? ` · '${student.user.graduationYear.slice(-2)}` : ''}
            </AppText>
          </View>
        </View>

        {onToggleFollow && (
          <Pressable
            onPress={onToggleFollow}
            hitSlop={8}
            style={styles.followBtn}
            accessibilityRole="button"
            accessibilityLabel={student.isFollowing ? 'Unfollow scholar' : 'Follow scholar'}
          >
            <Animated.View style={{ transform: [{ scale: heartScale }] }}>
              <Heart
                size={16}
                color={student.isFollowing ? theme.colors.maroon : theme.colors.textMuted}
                fill={student.isFollowing ? theme.colors.maroon : 'transparent'}
              />
            </Animated.View>
          </Pressable>
        )}
      </View>

      {!compact && student.bio ? (
        <AppText variant="bodySmall" color="secondary" numberOfLines={2} style={styles.bio}>
          {student.bio}
        </AppText>
      ) : null}

      <View style={styles.skillsRow}>
        {student.skills.slice(0, 3).map((skill, idx) => (
          <AppBadge key={idx} label={skill} variant="neutral" size="sm" />
        ))}
      </View>

      {/* Minimal Footer: Mutuals & Connect CTA */}
      <View style={styles.footerRow}>
        <AppText variant="caption" color="muted" style={styles.mutualText}>
          {student.mutualConnections > 0
            ? `${student.mutualConnections} mutuals`
            : 'NIU Cohort'}
        </AppText>

        <AppButton
          title={isConnected ? 'Connected' : isPending ? 'Pending' : 'Connect'}
          variant={isConnected ? 'secondary' : isPending ? 'outline' : 'primary'}
          size="sm"
          leadingIcon={
            isConnected ? (
              <UserCheck size={12} color={theme.colors.textPrimary} />
            ) : (
              <UserPlus
                size={12}
                color={isPending ? theme.colors.maroon : theme.colors.textInverse}
              />
            )
          }
          onPress={() => {
            onToggleConnect();
            if (!isConnected && !isPending) {
              useUIStore
                .getState()
                .showToast(`Invite sent to ${student.user.fullName.split(' ')[0]}`, 'success');
            }
          }}
          style={styles.connectButton}
        />
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing.md,
    borderRadius: theme.radius.card,
  },
  compactCard: {
    width: 244,
    marginRight: 10,
    marginBottom: 0,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  avatarGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  textGroup: {
    marginLeft: theme.spacing.sm,
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  followBtn: {
    padding: 4,
  },
  bio: {
    lineHeight: 18,
    marginBottom: theme.spacing.sm,
  },
  skillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: theme.spacing.md,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.borderSubtle,
    paddingTop: theme.spacing.xs,
  },
  mutualText: {
    fontSize: 11,
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  connectButton: {
    minWidth: 88,
    height: 32,
  },
});
