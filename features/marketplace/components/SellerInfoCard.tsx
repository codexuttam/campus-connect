import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { CheckCircle2, ShieldCheck, Ban, ChevronRight } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { AppAvatar } from '../../../components/ui/AppAvatar';
import { AppCard } from '../../../components/ui/AppCard';
import { ScalePressable } from '../../../components/motion';
import { MarketplaceSeller } from '../types';
import { theme } from '../../../theme';

export interface SellerInfoCardProps {
  seller: MarketplaceSeller;
  onPressProfile?: () => void;
  onBlockSeller?: () => void;
}

export const SellerInfoCard: React.FC<SellerInfoCardProps> = ({
  seller,
  onPressProfile,
  onBlockSeller,
}) => {
  return (
    <AppCard variant="default" padding="md" style={styles.card}>
      <ScalePressable
        onPress={onPressProfile}
        disabled={!onPressProfile}
        pressedScale={0.985}
        contentStyle={styles.sellerHeader}
      >
        <AppAvatar
          name={seller.fullName}
          source={seller.avatarUrl ? { uri: seller.avatarUrl } : undefined}
          size="lg"
          showLiveDot={seller.isCollegeVerified}
        />
        <View style={styles.sellerDetails}>
          <View style={styles.nameRow}>
            <AppText variant="bodyMedium" style={styles.sellerName} numberOfLines={1}>
              {seller.fullName}
            </AppText>
            {seller.isCollegeVerified && (
              <View style={styles.verifiedBadge}>
                <CheckCircle2 size={12} color={theme.colors.olive} strokeWidth={2.4} />
                <AppText variant="caption" style={styles.verifiedText}>
                  Verified
                </AppText>
              </View>
            )}
          </View>

          <AppText variant="caption" color="secondary" numberOfLines={1}>
            {seller.courseOrBranch || seller.collegeName}
            {seller.graduationYear ? ` · '${seller.graduationYear.slice(-2)}` : ''}
          </AppText>

          <View style={styles.statsRow}>
            {seller.memberSince && (
              <AppText variant="caption" color="muted">
                Since {seller.memberSince}
              </AppText>
            )}
            {typeof seller.soldCount === 'number' && seller.soldCount > 0 && (
              <AppText variant="caption" color="muted">
                {' · '}
                {seller.soldCount} sold
              </AppText>
            )}
          </View>
        </View>
        {onPressProfile && (
          <ChevronRight size={16} color={theme.colors.textMuted} />
        )}
      </ScalePressable>

      {/* Concise Campus Pickup Strip */}
      <View style={styles.safetyNotice}>
        <ShieldCheck size={14} color={theme.colors.olive} strokeWidth={1.8} />
        <AppText variant="caption" color="secondary" style={styles.safetyText} numberOfLines={1}>
          Daylight pickup · Library · SET Block B · Cafeteria
        </AppText>
      </View>

      {onBlockSeller && (
        <View style={styles.blockRow}>
          <Pressable
            onPress={onBlockSeller}
            style={styles.blockButton}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={`Block ${seller.fullName}`}
          >
            <Ban size={11.5} color={theme.colors.textSecondary} />
            <AppText variant="caption" color="secondary" style={styles.blockText}>
              Hide listings from {seller.fullName.split(' ')[0]}
            </AppText>
          </Pressable>
        </View>
      )}
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: theme.spacing.sm,
  },
  sellerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sellerDetails: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    marginBottom: 2,
  },
  sellerName: {
    color: theme.colors.textPrimary,
    fontWeight: '700',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: theme.colors.oliveLight,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: theme.radius.xs,
  },
  verifiedText: {
    color: theme.colors.olive,
    fontSize: 10,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  safetyNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.borderSubtle,
  },
  safetyText: {
    flex: 1,
    fontSize: 11,
  },
  blockRow: {
    marginTop: theme.spacing.sm,
    paddingTop: theme.spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.borderSubtle,
    alignItems: 'flex-start',
  },
  blockButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 2,
  },
  blockText: {
    fontSize: 11,
  },
});
