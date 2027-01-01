import React, { useState, useEffect } from 'react';
import {
  View,
  Modal,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
} from 'react-native';
import { X } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { AppButton } from '../../../components/ui/AppButton';
import { AnimatedChip } from '../../../components/motion';
import {
  MarketplaceFilters,
  MarketplaceSortOption,
} from '../types';
import {
  CONDITION_ITEMS,
  LISTING_TYPE_ITEMS,
  MARKETPLACE_CURRENCY,
  formatAmount,
} from '../utils/formatters';
import { theme } from '../../../theme';

export interface MarketplaceFilterSheetProps {
  visible: boolean;
  filters: MarketplaceFilters;
  onApply: (filters: MarketplaceFilters) => void;
  onReset: () => void;
  onClose: () => void;
}

const SORT_OPTIONS: { id: MarketplaceSortOption; label: string }[] = [
  { id: 'newest', label: 'Newest' },
  { id: 'price_low', label: 'Price ↑' },
  { id: 'price_high', label: 'Price ↓' },
];

export const MarketplaceFilterSheet: React.FC<MarketplaceFilterSheetProps> = ({
  visible,
  filters,
  onApply,
  onReset,
  onClose,
}) => {
  const [localFilters, setLocalFilters] = useState<MarketplaceFilters>(filters);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters, visible]);

  const handleApply = () => {
    onApply(localFilters);
    onClose();
  };

  const handleReset = () => {
    const empty: MarketplaceFilters = { sortBy: 'newest' };
    setLocalFilters(empty);
    onReset();
    onClose();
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
            <AppText variant="h3" serif color="primary">
              Filter Listings
            </AppText>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel="Close filters"
            >
              <X size={20} color={theme.colors.textPrimary} strokeWidth={2} />
            </Pressable>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.section}>
              <AppText variant="captionMedium" color="secondary" style={styles.sectionTitle}>
                SORT
              </AppText>
              <View style={styles.chipRow}>
                {SORT_OPTIONS.map((opt) => (
                  <AnimatedChip
                    key={opt.id}
                    label={opt.label}
                    compact
                    selected={(localFilters.sortBy || 'newest') === opt.id}
                    onPress={() => setLocalFilters({ ...localFilters, sortBy: opt.id })}
                  />
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <AppText variant="captionMedium" color="secondary" style={styles.sectionTitle}>
                TYPE
              </AppText>
              <View style={styles.chipRow}>
                <AnimatedChip
                  label="All"
                  compact
                  selected={!localFilters.listingType}
                  onPress={() => setLocalFilters({ ...localFilters, listingType: undefined })}
                />
                {LISTING_TYPE_ITEMS.map((item) => {
                  const isSelected = localFilters.listingType === item.id;
                  return (
                    <AnimatedChip
                      key={item.id}
                      label={item.label}
                      compact
                      selected={isSelected}
                      onPress={() =>
                        setLocalFilters({
                          ...localFilters,
                          listingType: isSelected ? undefined : item.id,
                        })
                      }
                    />
                  );
                })}
              </View>
            </View>

            <View style={styles.section}>
              <AppText variant="captionMedium" color="secondary" style={styles.sectionTitle}>
                CONDITION
              </AppText>
              <View style={styles.chipRow}>
                <AnimatedChip
                  label="Any"
                  compact
                  selected={!localFilters.condition}
                  onPress={() => setLocalFilters({ ...localFilters, condition: undefined })}
                />
                {CONDITION_ITEMS.map((item) => {
                  const isSelected = localFilters.condition === item.id;
                  return (
                    <AnimatedChip
                      key={item.id}
                      label={item.label}
                      compact
                      selected={isSelected}
                      onPress={() =>
                        setLocalFilters({
                          ...localFilters,
                          condition: isSelected ? undefined : item.id,
                        })
                      }
                    />
                  );
                })}
              </View>
            </View>

            {/* Authentic INR Campus Budget Presets */}
            <View style={styles.section}>
              <AppText variant="captionMedium" color="secondary" style={styles.sectionTitle}>
                BUDGET ({MARKETPLACE_CURRENCY})
              </AppText>

              <View style={styles.presetChipsRow}>
                {[
                  { label: `Under ${formatAmount(200)}`, min: undefined, max: 200 },
                  { label: `${formatAmount(200)}–${formatAmount(500)}`, min: 200, max: 500 },
                  { label: `${formatAmount(500)}–${formatAmount(1000)}`, min: 500, max: 1000 },
                  { label: `${formatAmount(1000)}+`, min: 1000, max: undefined },
                ].map((preset) => {
                  const isActive =
                    localFilters.minPrice === preset.min &&
                    localFilters.maxPrice === preset.max;
                  return (
                    <AnimatedChip
                      key={preset.label}
                      label={preset.label}
                      compact
                      selected={isActive}
                      onPress={() =>
                        setLocalFilters({
                          ...localFilters,
                          minPrice: isActive ? undefined : preset.min,
                          maxPrice: isActive ? undefined : preset.max,
                        })
                      }
                    />
                  );
                })}
              </View>

              <View style={styles.priceInputsRow}>
                <View style={styles.priceInputBox}>
                  <AppText variant="caption" color="secondary">
                    Min
                  </AppText>
                  <TextInput
                    style={styles.priceInput}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor={theme.colors.textMuted}
                    value={localFilters.minPrice ? String(localFilters.minPrice) : ''}
                    onChangeText={(text) =>
                      setLocalFilters({
                        ...localFilters,
                        minPrice: text ? Number(text) : undefined,
                      })
                    }
                  />
                </View>
                <AppText variant="body" color="muted" style={{ alignSelf: 'center' }}>
                  —
                </AppText>
                <View style={styles.priceInputBox}>
                  <AppText variant="caption" color="secondary">
                    Max
                  </AppText>
                  <TextInput
                    style={styles.priceInput}
                    keyboardType="numeric"
                    placeholder="Any"
                    placeholderTextColor={theme.colors.textMuted}
                    value={localFilters.maxPrice ? String(localFilters.maxPrice) : ''}
                    onChangeText={(text) =>
                      setLocalFilters({
                        ...localFilters,
                        maxPrice: text ? Number(text) : undefined,
                      })
                    }
                  />
                </View>
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <AppButton
              variant="outline"
              title="Reset"
              onPress={handleReset}
              style={styles.actionBtn}
            />
            <AppButton
              variant="primary"
              title="Apply"
              onPress={handleApply}
              style={styles.actionBtn}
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
    maxHeight: '85%',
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
  closeButton: {
    padding: 6,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.surface,
  },
  content: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: theme.spacing.md,
  },
  section: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    letterSpacing: 0.8,
    marginBottom: 8,
    fontSize: 10.5,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  priceInputsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  priceInputBox: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  priceInput: {
    fontSize: 15,
    fontFamily: theme.fontFamilies.sans.regular,
    color: theme.colors.textPrimary,
    paddingVertical: 2,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: theme.spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.borderSubtle,
    gap: 12,
  },
  actionBtn: {
    flex: 1,
  },
});
