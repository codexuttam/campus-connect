import React from 'react';
import {
  View,
  Modal,
  StyleSheet,
  Pressable,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { X, MessageSquare, ShieldCheck, CheckCircle2, ArrowUpRight } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { AppButton } from '../../../components/ui/AppButton';
import { AppAvatar } from '../../../components/ui/AppAvatar';
import { ScalePressable } from '../../../components/motion';
import { useUIStore } from '../../../store/useUIStore';
import { MarketplaceListing } from '../types';
import { formatPrice } from '../utils/formatters';
import { theme } from '../../../theme';

export interface SellerContactModalProps {
  visible: boolean;
  listing: MarketplaceListing;
  onClose: () => void;
  onSaveListing?: () => void;
}

const QUICK_INQUIRIES = [
  'Is this still available?',
  'Meet at NIU Central Library?',
  'Can I check it after the 2 PM lecture?',
];

export const SellerContactModal: React.FC<SellerContactModalProps> = ({
  visible,
  listing,
  onClose,
  onSaveListing,
}) => {
  const router = useRouter();

  const coverImage =
    listing.images[0]?.imageUrl ||
    'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80';

  const formattedPrice = formatPrice(
    listing.price,
    listing.currency,
    listing.listingType,
    listing.exchangeFor
  );

  const handleOpenChat = (prefill?: string) => {
    onClose();
    router.push({
      pathname: '/(tabs)/chats',
      params: {
        listingId: listing.id,
        listingTitle: listing.title,
        listingPrice: formattedPrice,
        listingThumbnail: coverImage,
        sellerId: listing.seller.id,
        sellerName: listing.seller.fullName,
        ...(prefill ? { initialMessage: prefill } : {}),
      },
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.dismissOverlay} onPress={onClose} />

        <View style={styles.sheetContainer}>
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <MessageSquare size={19} color={theme.colors.maroon} />
              <AppText variant="h3" serif color="primary">
                Message Seller
              </AppText>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close dialog"
            >
              <X size={18} color={theme.colors.textPrimary} />
            </Pressable>
          </View>

          <View style={styles.content}>
            {/* Compact Listing Preview */}
            <View style={styles.previewCard}>
              <Image source={{ uri: coverImage }} style={styles.previewImage} resizeMode="cover" />
              <View style={styles.previewInfo}>
                <AppText variant="captionMedium" color="primary" numberOfLines={1}>
                  {listing.title}
                </AppText>
                <AppText variant="bodySmallMedium" color="primary" style={styles.priceHighlight}>
                  {formattedPrice}
                </AppText>
                <AppText variant="caption" color="secondary" numberOfLines={1}>
                  {listing.meetupSpot || 'NIU Central Library'}
                </AppText>
              </View>
            </View>

            {/* Seller Row */}
            <View style={styles.sellerRow}>
              <AppAvatar
                name={listing.seller.fullName}
                source={listing.seller.avatarUrl ? { uri: listing.seller.avatarUrl } : undefined}
                size="md"
                showLiveDot={listing.seller.isCollegeVerified}
              />
              <View style={styles.sellerMeta}>
                <View style={styles.nameBadgeRow}>
                  <AppText variant="bodySmallMedium" color="primary">
                    {listing.seller.fullName}
                  </AppText>
                  {listing.seller.isCollegeVerified && (
                    <View style={styles.verifiedChip}>
                      <CheckCircle2 size={11} color={theme.colors.olive} strokeWidth={2.4} />
                      <AppText variant="caption" style={styles.verifiedChipText}>
                        Verified
                      </AppText>
                    </View>
                  )}
                </View>
                <AppText variant="caption" color="secondary">
                  {listing.seller.courseOrBranch || listing.seller.collegeName}
                </AppText>
              </View>
            </View>

            {/* 1-Tap Quick Inquiry Prompts */}
            <AppText variant="captionMedium" color="secondary" style={styles.quickKicker}>
              QUICK INQUIRY
            </AppText>
            <View style={styles.quickList}>
              {QUICK_INQUIRIES.map((prompt) => (
                <ScalePressable
                  key={prompt}
                  pressedScale={0.98}
                  onPress={() => handleOpenChat(prompt)}
                  contentStyle={styles.quickRow}
                >
                  <AppText variant="bodySmall" color="primary" style={{ flex: 1 }}>
                    {prompt}
                  </AppText>
                  <ArrowUpRight size={14} color={theme.colors.maroon} />
                </ScalePressable>
              ))}
            </View>

            <View style={styles.safeHint}>
              <ShieldCheck size={14} color={theme.colors.olive} />
              <AppText variant="caption" color="secondary" style={styles.safeHintText}>
                Meet in daylight at NIU Central Library, SET Block B, or Main Cafeteria.
              </AppText>
            </View>
          </View>

          <View style={styles.footer}>
            {onSaveListing && (
              <AppButton
                variant="outline"
                title={listing.isSaved ? 'Saved' : 'Save'}
                onPress={() => {
                  onSaveListing();
                  useUIStore
                    .getState()
                    .showToast(
                      listing.isSaved ? 'Removed from saved books' : 'Saved to Book Exchange',
                      'info'
                    );
                }}
                style={styles.saveBtn}
              />
            )}
            <AppButton
              variant="primary"
              title="Open Direct Chat"
              onPress={() => handleOpenChat()}
              style={styles.chatBtn}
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
  sheetContainer: {
    backgroundColor: theme.colors.card,
    borderTopLeftRadius: theme.radius.xl,
    borderTopRightRadius: theme.radius.xl,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: theme.colors.border,
    paddingBottom: 28,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.screenPadding,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderSubtle,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  closeBtn: {
    padding: 6,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
  },
  content: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: theme.spacing.md,
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 8,
    gap: 10,
    marginBottom: theme.spacing.md,
  },
  previewImage: {
    width: 50,
    height: 50,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceLight,
  },
  previewInfo: {
    flex: 1,
  },
  priceHighlight: {
    color: theme.colors.maroon,
    fontWeight: '700',
    marginTop: 1,
  },
  sellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: theme.spacing.md,
  },
  sellerMeta: {
    flex: 1,
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  verifiedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: theme.colors.oliveLight,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: theme.radius.xs,
  },
  verifiedChipText: {
    color: theme.colors.olive,
    fontSize: 9.5,
    fontWeight: '600',
  },
  quickKicker: {
    fontSize: 10,
    letterSpacing: theme.letterSpacing.wider,
    marginBottom: 6,
  },
  quickList: {
    gap: 6,
    marginBottom: theme.spacing.md,
  },
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.background,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  safeHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.md,
  },
  safeHintText: {
    flex: 1,
    fontSize: 11,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.screenPadding,
    gap: 10,
  },
  saveBtn: {
    flex: 0.9,
  },
  chatBtn: {
    flex: 1.5,
  },
});
