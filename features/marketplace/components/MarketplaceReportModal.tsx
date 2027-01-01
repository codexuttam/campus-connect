import React, { useState } from 'react';
import {
  View,
  Modal,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
} from 'react-native';
import { X, ShieldAlert } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { AppButton } from '../../../components/ui/AppButton';
import { AnimatedChip } from '../../../components/motion';
import { useUIStore } from '../../../store/useUIStore';
import { MarketplaceReportReason } from '../types';
import { theme } from '../../../theme';
import { showAlert } from '../../../services/dialog';

export interface MarketplaceReportModalProps {
  visible: boolean;
  listingTitle: string;
  onClose: () => void;
  onSubmitReport: (reason: MarketplaceReportReason, details?: string) => Promise<void>;
  isLoading?: boolean;
}

const REPORT_REASONS: { id: MarketplaceReportReason; label: string; description: string }[] = [
  {
    id: 'prohibited_item',
    label: 'Prohibited Item',
    description: 'Restricted items, leaked exams, or unauthorized materials.',
  },
  {
    id: 'counterfeit_or_fraud',
    label: 'Fraud / Scam',
    description: 'Misleading photos or suspicious advance-payment requests.',
  },
  {
    id: 'suspicious_pricing',
    label: 'Predatory Price',
    description: 'Unfair price gouging on student textbooks or gear.',
  },
  {
    id: 'inappropriate_content',
    label: 'Inappropriate',
    description: 'Offensive media or abusive language.',
  },
  {
    id: 'harassment_or_spam',
    label: 'Duplicate / Spam',
    description: 'Repeated spam listings or commercial promotion.',
  },
  {
    id: 'not_a_student',
    label: 'Outside Vendor',
    description: 'Non-NIU commercial seller operating on campus.',
  },
  {
    id: 'other',
    label: 'Other',
    description: 'Another campus policy concern.',
  },
];

export const MarketplaceReportModal: React.FC<MarketplaceReportModalProps> = ({
  visible,
  listingTitle,
  onClose,
  onSubmitReport,
  isLoading = false,
}) => {
  const [selectedReason, setSelectedReason] = useState<MarketplaceReportReason>('prohibited_item');
  const [details, setDetails] = useState('');

  const handleSubmit = async () => {
    try {
      await onSubmitReport(selectedReason, details.trim() || undefined);
      setDetails('');
      onClose();
      useUIStore.getState().showToast('Flagged for NIU moderation council', 'info');
    } catch (err: any) {
      showAlert('Submission Error', err?.message || 'Could not submit report.');
    }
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
              <ShieldAlert size={19} color={theme.colors.error} />
              <AppText variant="h3" serif color="primary">
                Report Listing
              </AppText>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close report dialog"
            >
              <X size={18} color={theme.colors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <AppText variant="bodySmall" color="secondary" style={styles.itemRef} numberOfLines={1}>
              <AppText variant="bodySmallMedium" color="primary">{listingTitle}</AppText>
            </AppText>

            <AppText variant="captionMedium" color="secondary" style={styles.sectionLabel}>
              REASON
            </AppText>

            <View style={styles.reasonChips}>
              {REPORT_REASONS.map((r) => (
                <AnimatedChip
                  key={r.id}
                  label={r.label}
                  compact
                  selected={selectedReason === r.id}
                  onPress={() => setSelectedReason(r.id)}
                />
              ))}
            </View>

            {selectedReason && (
              <AppText variant="caption" color="secondary" style={styles.reasonHint}>
                {REPORT_REASONS.find((r) => r.id === selectedReason)?.description}
              </AppText>
            )}

            <AppText variant="captionMedium" color="secondary" style={styles.sectionLabel}>
              NOTES (OPTIONAL)
            </AppText>
            <TextInput
              style={styles.detailsInput}
              placeholder="Optional context for moderators…"
              placeholderTextColor={theme.colors.textMuted}
              value={details}
              onChangeText={setDetails}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              maxLength={400}
            />
          </ScrollView>

          <View style={styles.footer}>
            <AppButton
              variant="outline"
              title="Cancel"
              onPress={onClose}
              style={styles.footerBtn}
              disabled={isLoading}
            />
            <AppButton
              variant="primary"
              title="Submit"
              onPress={handleSubmit}
              loading={isLoading}
              style={styles.footerBtn}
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
    maxHeight: '90%',
    paddingBottom: 24,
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
    paddingTop: theme.spacing.sm,
  },
  itemRef: {
    marginBottom: theme.spacing.md,
  },
  sectionLabel: {
    letterSpacing: 0.8,
    marginBottom: 8,
    fontSize: 10.5,
  },
  reasonChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: theme.spacing.sm,
  },
  reasonHint: {
    marginBottom: theme.spacing.md,
    lineHeight: 17,
  },
  detailsInput: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 10,
    fontSize: 13,
    color: theme.colors.textPrimary,
    minHeight: 68,
    marginBottom: theme.spacing.md,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: theme.spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.borderSubtle,
    gap: 12,
  },
  footerBtn: {
    flex: 1,
  },
});
