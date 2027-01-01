import React from 'react';
import {
  View,
  Modal,
  StyleSheet,
  Pressable,
  Image,
  ScrollView,
} from 'react-native';
import { X, Users, Calendar, ShieldCheck, Check, Plus, Building2 } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { AppBadge } from '../../../components/ui/AppBadge';
import { AppButton } from '../../../components/ui/AppButton';
import { HolographicSheen } from '../../../components/motion';
import { useUIStore } from '../../../store/useUIStore';
import { Community } from '../types';
import { theme } from '../../../theme';

export interface CommunityDetailsModalProps {
  community: Community | null;
  visible: boolean;
  onClose: () => void;
  onToggleJoin: () => void;
}

export const CommunityDetailsModal: React.FC<CommunityDetailsModalProps> = ({
  community,
  visible,
  onClose,
  onToggleJoin,
}) => {
  if (!visible || !community) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.dismissOverlay} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.heroWrap}>
            <Image
              source={{ uri: community.coverImage }}
              style={styles.heroImage}
              resizeMode="cover"
            />
            {community.isOfficialSociety && (
              <HolographicSheen tint="rgba(255, 255, 255, 0.18)" />
            )}
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Close community details"
            >
              <X size={18} color={theme.colors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            <View style={styles.badgeRow}>
              <AppBadge label={community.category} variant="maroon" size="sm" />
              {community.isOfficialSociety && (
                <AppBadge label="Official Society" variant="olive" size="sm" dot />
              )}
            </View>

            <View style={styles.titleRow}>
              <AppText variant="h2" serif color="primary" style={styles.title}>
                {community.name}
              </AppText>
              {community.isOfficialSociety && (
                <ShieldCheck size={18} color={theme.colors.olive} />
              )}
            </View>

            <AppText variant="body" color="secondary" style={styles.description}>
              {community.description}
            </AppText>

            <View style={styles.metaCard}>
              <View style={styles.metaItem}>
                <Users size={15} color={theme.colors.maroon} />
                <AppText variant="bodySmallMedium" color="primary">
                  {community.memberCount.toLocaleString('en-IN')} members
                </AppText>
              </View>

              <View style={styles.metaItem}>
                <Building2 size={15} color={theme.colors.olive} />
                <AppText variant="bodySmall" color="secondary">
                  {community.collegeAffiliation}
                </AppText>
              </View>

              {community.meetingSchedule && (
                <View style={styles.metaItem}>
                  <Calendar size={15} color={theme.colors.textSecondary} />
                  <AppText variant="bodySmall" color="secondary">
                    {community.meetingSchedule}
                  </AppText>
                </View>
              )}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <AppButton
              title={community.isJoined ? 'Joined' : 'Join Society'}
              variant={community.isJoined ? 'secondary' : 'primary'}
              fullWidth
              leadingIcon={
                community.isJoined ? (
                  <Check size={16} color={theme.colors.textPrimary} strokeWidth={2.4} />
                ) : (
                  <Plus size={16} color="#FFFFFF" strokeWidth={2.4} />
                )
              }
              onPress={() => {
                onToggleJoin();
                if (!community.isJoined) {
                  useUIStore.getState().showToast(`Joined ${community.name}`, 'success');
                }
              }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 24, 30, 0.52)',
    justifyContent: 'flex-end',
  },
  dismissOverlay: {
    flex: 1,
  },
  sheet: {
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: theme.radius.xl,
    borderTopRightRadius: theme.radius.xl,
    overflow: 'hidden',
    maxHeight: '84%',
    paddingBottom: 28,
  },
  heroWrap: {
    position: 'relative',
    height: 168,
    backgroundColor: theme.colors.surface,
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  closeBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  body: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: theme.spacing.md,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: theme.spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: theme.spacing.sm,
  },
  title: {
    flex: 1,
  },
  description: {
    lineHeight: 21,
    marginBottom: theme.spacing.lg,
  },
  metaCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    gap: 10,
    marginBottom: theme.spacing.lg,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  footer: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: theme.spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.border,
  },
});
