import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { Users, Check, Plus, ShieldCheck } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { AppCard } from '../../../components/ui/AppCard';
import { AppBadge } from '../../../components/ui/AppBadge';
import { AppButton } from '../../../components/ui/AppButton';
import { useUIStore } from '../../../store/useUIStore';
import { Community } from '../types';
import { theme } from '../../../theme';

export interface CommunityCardProps {
  community: Community;
  onPress: () => void;
  onToggleJoin: () => void;
  compact?: boolean;
}

export const CommunityCard: React.FC<CommunityCardProps> = ({
  community,
  onPress,
  onToggleJoin,
  compact = false,
}) => {
  const formattedMembers =
    community.memberCount >= 1000
      ? `${(community.memberCount / 1000).toFixed(1)}k`
      : String(community.memberCount);

  return (
    <AppCard
      variant="default"
      padding="none"
      onPress={onPress}
      style={[styles.card, compact && styles.compactCard]}
    >
      <View style={styles.imageBox}>
        <Image source={{ uri: community.coverImage }} style={styles.coverImage} resizeMode="cover" />
        <View style={styles.categoryBadge}>
          <AppBadge label={community.category} variant="neutral" size="sm" />
        </View>
        {community.isOfficialSociety && (
          <View style={styles.officialBadge}>
            <AppBadge label="Official" variant="olive" size="sm" dot />
          </View>
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.nameRow}>
          <AppText variant="bodyLarge" serif color="primary" numberOfLines={1} style={styles.name}>
            {community.name}
          </AppText>
          {community.isOfficialSociety ? (
            <ShieldCheck size={14} color={theme.colors.olive} />
          ) : null}
        </View>

        <AppText variant="caption" color="secondary" numberOfLines={compact ? 1 : 2} style={styles.desc}>
          {community.description}
        </AppText>

        <View style={styles.footerRow}>
          <View style={styles.memberBox}>
            <Users size={12} color={theme.colors.textMuted} />
            <AppText variant="caption" color="secondary" style={styles.memberCount}>
              {formattedMembers}
            </AppText>
          </View>

          <AppButton
            title={community.isJoined ? 'Joined' : 'Join'}
            variant={community.isJoined ? 'secondary' : 'primary'}
            size="sm"
            leadingIcon={
              community.isJoined ? (
                <Check size={12} color={theme.colors.textPrimary} strokeWidth={2.5} />
              ) : (
                <Plus size={12} color={theme.colors.textInverse} strokeWidth={2.5} />
              )
            }
            onPress={() => {
              onToggleJoin();
              if (!community.isJoined) {
                useUIStore.getState().showToast(`Joined ${community.name}`, 'success');
              }
            }}
            style={styles.joinButton}
          />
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
    width: 236,
    marginRight: 12,
    marginBottom: 0,
  },
  imageBox: {
    position: 'relative',
    width: '100%',
    height: 106,
    backgroundColor: theme.colors.surface,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  categoryBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
  },
  officialBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
  },
  content: {
    padding: theme.spacing.md,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 3,
  },
  name: {
    flex: 1,
  },
  desc: {
    lineHeight: 17,
    marginBottom: theme.spacing.sm,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.borderSubtle,
    paddingTop: theme.spacing.xs + 2,
  },
  memberBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  memberCount: {
    fontSize: 11.5,
  },
  joinButton: {
    minWidth: 78,
    height: 32,
  },
});
