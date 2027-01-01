import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Check, AlertCircle, ShieldAlert } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { AppButton } from '../../../components/ui/AppButton';
import { AppCard } from '../../../components/ui/AppCard';
import {
  AnimatedChip,
  AnimatedProgressBar,
  CharacterRing,
  PageTransitionView,
} from '../../../components/motion';
import { ListingImagePicker } from './ListingImagePicker';
import { ProductConditionBadge } from './ProductConditionBadge';
import {
  CreateListingInput,
  MarketplaceCategory,
  MarketplaceCondition,
  MarketplaceListingType,
} from '../types';
import {
  CATEGORY_ITEMS,
  CONDITION_ITEMS,
  LISTING_TYPE_ITEMS,
  MARKETPLACE_CURRENCY,
  formatPrice,
  getCategoryLabel,
} from '../utils/formatters';
import { validateListingInput } from '../utils/validation';
import { theme } from '../../../theme';
import { showAlert } from '../../../services/dialog';
import { useUIStore } from '../../../store/useUIStore';

export interface ListingFormProps {
  initialValues?: Partial<CreateListingInput>;
  onSubmit: (values: CreateListingInput) => Promise<void>;
  isLoading?: boolean;
  submitButtonText?: string;
  isEditing?: boolean;
}

const PICKUP_ZONES = [
  'NIU Central Library',
  'SET Block B Atrium',
  'Main Cafeteria',
  'Admin Block Reception',
];

export const ListingForm: React.FC<ListingFormProps> = ({
  initialValues,
  onSubmit,
  isLoading = false,
  submitButtonText = 'Publish Listing',
  isEditing = false,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const showToast = useUIStore((s) => s.showToast);

  const [images, setImages] = useState<string[]>(initialValues?.images || []);
  const [title, setTitle] = useState(initialValues?.title || '');
  const [category, setCategory] = useState<MarketplaceCategory>(
    initialValues?.category || 'books'
  );
  const [listingType, setListingType] = useState<MarketplaceListingType>(
    initialValues?.listingType || 'sell'
  );
  const [condition, setCondition] = useState<MarketplaceCondition>(
    initialValues?.condition || 'like_new'
  );
  const [price, setPrice] = useState(
    initialValues?.price !== undefined ? String(initialValues.price) : ''
  );
  const [exchangeFor, setExchangeFor] = useState(initialValues?.exchangeFor || '');
  const [meetupSpot, setMeetupSpot] = useState(
    initialValues?.meetupSpot || 'NIU Central Library'
  );
  const [description, setDescription] = useState(initialValues?.description || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const currentPayload: CreateListingInput = {
    title,
    description,
    category,
    listingType,
    condition,
    price: listingType === 'free' ? 0 : Number(price) || 0,
    currency: MARKETPLACE_CURRENCY,
    exchangeFor: listingType === 'exchange' ? exchangeFor : undefined,
    meetupSpot,
    images,
  };

  const validateStep1 = (): boolean => {
    if (images.length === 0) {
      setErrors({ images: 'Attach at least one photo to continue.' });
      return false;
    }
    setErrors({});
    return true;
  };

  const validateStep2 = (): boolean => {
    const { isValid, errors: validationErrors } = validateListingInput(currentPayload);
    setErrors(validationErrors);
    return isValid;
  };

  const handleNext = () => {
    if (step === 1) {
      if (validateStep1()) setStep(2);
    } else if (step === 2) {
      if (validateStep2()) setStep(3);
    }
  };

  const handleBack = () => {
    if (step === 3) setStep(2);
    else if (step === 2) setStep(1);
  };

  const handleSubmit = async () => {
    const { isValid, errors: finalErrors } = validateListingInput(currentPayload);
    if (!isValid) {
      setErrors(finalErrors);
      showAlert('Check Details', Object.values(finalErrors)[0]);
      return;
    }

    try {
      await onSubmit({ ...currentPayload, status: 'active' });
      showToast(
        isEditing ? 'Listing updated' : 'Published to NIU Book Exchange',
        'success'
      );
    } catch (err: any) {
      showAlert('Submission Error', err?.message || 'Could not publish listing.');
    }
  };

  const handleSaveDraft = async () => {
    const { isValid, errors: finalErrors } = validateListingInput(currentPayload);
    if (!isValid) {
      setErrors(finalErrors);
      showAlert('Check Details', Object.values(finalErrors)[0]);
      return;
    }

    try {
      await onSubmit({ ...currentPayload, status: 'draft' });
      showToast('Draft saved', 'info');
    } catch (err: any) {
      showAlert('Draft Error', err?.message || 'Could not save draft.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.keyboardContainer}
    >
      {/* Step Header + Animated Sweep */}
      <View style={styles.headerBlock}>
        <View style={styles.stepsHeader}>
          <View style={styles.stepIndicatorItem}>
            <View style={[styles.stepCircle, step >= 1 && styles.stepCircleActive]}>
              <AppText variant="caption" style={[styles.stepNum, step >= 1 && styles.stepNumActive]}>
                1
              </AppText>
            </View>
            <AppText variant="caption" color={step >= 1 ? 'primary' : 'muted'}>
              Photos
            </AppText>
          </View>

          <View style={[styles.stepLine, step >= 2 && styles.stepLineActive]} />

          <View style={styles.stepIndicatorItem}>
            <View style={[styles.stepCircle, step >= 2 && styles.stepCircleActive]}>
              <AppText variant="caption" style={[styles.stepNum, step >= 2 && styles.stepNumActive]}>
                2
              </AppText>
            </View>
            <AppText variant="caption" color={step >= 2 ? 'primary' : 'muted'}>
              Specs
            </AppText>
          </View>

          <View style={[styles.stepLine, step >= 3 && styles.stepLineActive]} />

          <View style={styles.stepIndicatorItem}>
            <View style={[styles.stepCircle, step >= 3 && styles.stepCircleActive]}>
              <AppText variant="caption" style={[styles.stepNum, step >= 3 && styles.stepNumActive]}>
                3
              </AppText>
            </View>
            <AppText variant="caption" color={step >= 3 ? 'primary' : 'muted'}>
              Publish
            </AppText>
          </View>
        </View>
        <AnimatedProgressBar
          percent={(step / 3) * 100}
          height={2.5}
          fillColor={theme.colors.maroon}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <PageTransitionView transitionKey={String(step)}>
          {/* ================= STEP 1: PHOTOS ================= */}
          {step === 1 && (
            <View style={styles.stepContainer}>
              <View style={styles.stepTitleBlock}>
                <AppText variant="h2" serif color="primary">
                  Item Photos
                </AppText>
                <AppText variant="bodySmall" color="secondary">
                  First photo sets the cover.
                </AppText>
              </View>

              <ListingImagePicker
                images={images}
                onChangeImages={(newImages) => {
                  setImages(newImages);
                  if (newImages.length > 0 && errors.images) {
                    setErrors((prev) => {
                      const copy = { ...prev };
                      delete copy.images;
                      return copy;
                    });
                  }
                }}
                maxImages={5}
              />

              {errors.images && (
                <View style={styles.errorBanner}>
                  <AlertCircle size={15} color={theme.colors.error} />
                  <AppText variant="caption" style={styles.errorText}>
                    {errors.images}
                  </AppText>
                </View>
              )}

              <View style={styles.safetyCard}>
                <ShieldAlert size={15} color={theme.colors.maroon} />
                <AppText variant="caption" color="secondary" style={styles.safetyCardText}>
                  Avoid visible ID cards, room keys, or bank cards.
                </AppText>
              </View>

              <View style={styles.navButtons}>
                <AppButton
                  variant="primary"
                  title="Next: Specs"
                  onPress={handleNext}
                  disabled={images.length === 0}
                />
              </View>
            </View>
          )}

          {/* ================= STEP 2: DETAILS ================= */}
          {step === 2 && (
            <View style={styles.stepContainer}>
              <View style={styles.stepTitleBlock}>
                <AppText variant="h2" serif color="primary">
                  Listing Specs
                </AppText>
                <AppText variant="bodySmall" color="secondary">
                  Clear specs help NIU peers find your listing fast.
                </AppText>
              </View>

              {errors.prohibited && (
                <View style={styles.prohibitedBanner}>
                  <AlertCircle size={16} color={theme.colors.error} />
                  <AppText variant="caption" style={styles.errorText}>
                    {errors.prohibited}
                  </AppText>
                </View>
              )}

              {/* Listing Type Chips */}
              <View style={styles.fieldGroup}>
                <AppText variant="captionMedium" color="secondary" style={styles.fieldLabel}>
                  INTENT
                </AppText>
                <View style={styles.chipRow}>
                  {LISTING_TYPE_ITEMS.map((item) => (
                    <AnimatedChip
                      key={item.id}
                      label={item.label}
                      selected={listingType === item.id}
                      compact
                      onPress={() => {
                        setListingType(item.id);
                        if (item.id === 'free') setPrice('0');
                      }}
                    />
                  ))}
                </View>
              </View>

              {/* Title Input */}
              <View style={styles.fieldGroup}>
                <AppText variant="captionMedium" color="secondary" style={styles.fieldLabel}>
                  TITLE *
                </AppText>
                <TextInput
                  style={[styles.input, errors.title && styles.inputError]}
                  placeholder="e.g. DBMS (Korth) 7th Ed or Casio fx-991EX"
                  placeholderTextColor={theme.colors.textMuted}
                  value={title}
                  onChangeText={(t) => {
                    setTitle(t);
                    if (errors.title) {
                      setErrors((prev) => {
                        const copy = { ...prev };
                        delete copy.title;
                        return copy;
                      });
                    }
                  }}
                  maxLength={80}
                />
                <View style={styles.charCountRow}>
                  {errors.title ? (
                    <AppText variant="caption" style={styles.fieldError}>
                      {errors.title}
                    </AppText>
                  ) : (
                    <View />
                  )}
                  <AppText variant="caption" color="muted">
                    {title.length}/80
                  </AppText>
                </View>
              </View>

              {/* Category selection */}
              <View style={styles.fieldGroup}>
                <AppText variant="captionMedium" color="secondary" style={styles.fieldLabel}>
                  CATEGORY *
                </AppText>
                <View style={styles.chipRow}>
                  {CATEGORY_ITEMS.filter((c) => c.id !== 'all' && c.id !== 'free_items').map(
                    (cat) => (
                      <AnimatedChip
                        key={cat.id}
                        label={cat.label}
                        selected={category === cat.id}
                        compact
                        onPress={() => setCategory(cat.id)}
                      />
                    )
                  )}
                </View>
              </View>

              {/* Condition selection */}
              <View style={styles.fieldGroup}>
                <AppText variant="captionMedium" color="secondary" style={styles.fieldLabel}>
                  CONDITION *
                </AppText>
                <View style={styles.chipRow}>
                  {CONDITION_ITEMS.map((cond) => (
                    <AnimatedChip
                      key={cond.id}
                      label={cond.label}
                      selected={condition === cond.id}
                      compact
                      onPress={() => setCondition(cond.id)}
                    />
                  ))}
                </View>
              </View>

              {/* Dynamic Price / Exchange input */}
              {listingType === 'sell' && (
                <View style={styles.fieldGroup}>
                  <AppText variant="captionMedium" color="secondary" style={styles.fieldLabel}>
                    PRICE ({MARKETPLACE_CURRENCY}) *
                  </AppText>
                  <TextInput
                    style={[styles.input, errors.price && styles.inputError]}
                    placeholder="e.g. 350"
                    placeholderTextColor={theme.colors.textMuted}
                    value={price}
                    onChangeText={(p) => {
                      setPrice(p);
                      if (errors.price) {
                        setErrors((prev) => {
                          const copy = { ...prev };
                          delete copy.price;
                          return copy;
                        });
                      }
                    }}
                    keyboardType="numeric"
                  />
                  {errors.price && (
                    <AppText variant="caption" style={styles.fieldError}>
                      {errors.price}
                    </AppText>
                  )}
                </View>
              )}

              {listingType === 'exchange' && (
                <View style={styles.fieldGroup}>
                  <AppText variant="captionMedium" color="secondary" style={styles.fieldLabel}>
                    SWAP FOR *
                  </AppText>
                  <TextInput
                    style={[styles.input, errors.exchangeFor && styles.inputError]}
                    placeholder="e.g. Operating Systems (Galvin) or Casio fx-991EX"
                    placeholderTextColor={theme.colors.textMuted}
                    value={exchangeFor}
                    onChangeText={(e) => {
                      setExchangeFor(e);
                      if (errors.exchangeFor) {
                        setErrors((prev) => {
                          const copy = { ...prev };
                          delete copy.exchangeFor;
                          return copy;
                        });
                      }
                    }}
                    maxLength={100}
                  />
                  {errors.exchangeFor && (
                    <AppText variant="caption" style={styles.fieldError}>
                      {errors.exchangeFor}
                    </AppText>
                  )}
                </View>
              )}

              {listingType === 'free' && (
                <View style={styles.freeNoticeBox}>
                  <AppText variant="captionMedium" color="primary">
                    Zero-cost giveaway · Highlighted in Free Books
                  </AppText>
                </View>
              )}

              {/* Description */}
              <View style={styles.fieldGroup}>
                <View style={styles.labelWithGauge}>
                  <AppText variant="captionMedium" color="secondary" style={styles.fieldLabelInline}>
                    NOTES *
                  </AppText>
                  <CharacterRing current={description.length} max={1000} size={20} />
                </View>
                <TextInput
                  style={[styles.textArea, errors.description && styles.inputError]}
                  placeholder="Edition, condition notes, and pickup timing…"
                  placeholderTextColor={theme.colors.textMuted}
                  value={description}
                  onChangeText={(d) => {
                    setDescription(d);
                    if (errors.description) {
                      setErrors((prev) => {
                        const copy = { ...prev };
                        delete copy.description;
                        return copy;
                      });
                    }
                  }}
                  multiline
                  numberOfLines={4}
                  maxLength={1000}
                  textAlignVertical="top"
                />
                {errors.description && (
                  <AppText variant="caption" style={styles.fieldError}>
                    {errors.description}
                  </AppText>
                )}
              </View>

              {/* Safe Campus Meetup Spot Chips */}
              <View style={styles.fieldGroup}>
                <AppText variant="captionMedium" color="secondary" style={styles.fieldLabel}>
                  PICKUP ZONE
                </AppText>
                <View style={styles.chipRow}>
                  {PICKUP_ZONES.map((spot) => (
                    <AnimatedChip
                      key={spot}
                      label={spot}
                      selected={meetupSpot === spot}
                      compact
                      onPress={() => setMeetupSpot(spot)}
                    />
                  ))}
                </View>
              </View>

              <View style={styles.dualNavButtons}>
                <AppButton
                  variant="outline"
                  title="Back"
                  onPress={handleBack}
                  style={styles.halfBtn}
                />
                <AppButton
                  variant="primary"
                  title="Review"
                  onPress={handleNext}
                  style={styles.halfBtn}
                />
              </View>
            </View>
          )}

          {/* ================= STEP 3: REVIEW ================= */}
          {step === 3 && (
            <View style={styles.stepContainer}>
              <View style={styles.stepTitleBlock}>
                <AppText variant="h2" serif color="primary">
                  Review & Publish
                </AppText>
                <AppText variant="bodySmall" color="secondary">
                  Confirm listing details before publishing.
                </AppText>
              </View>

              <AppCard variant="default" padding="md" style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <View style={styles.reviewPriceRow}>
                    <AppText variant="h2" color="primary" style={styles.reviewPrice}>
                      {formatPrice(
                        listingType === 'free' ? 0 : Number(price),
                        MARKETPLACE_CURRENCY,
                        listingType,
                        exchangeFor
                      )}
                    </AppText>
                    <ProductConditionBadge condition={condition} size="md" />
                  </View>
                  <AppText variant="bodyLarge" color="primary" style={styles.reviewTitle}>
                    {title}
                  </AppText>
                </View>

                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <AppText variant="caption" color="muted">
                      Category:
                    </AppText>
                    <AppText variant="captionMedium" color="primary">
                      {getCategoryLabel(category)}
                    </AppText>
                  </View>

                  <View style={styles.metaItem}>
                    <AppText variant="caption" color="muted">
                      Pickup:
                    </AppText>
                    <AppText variant="captionMedium" color="primary">
                      {meetupSpot}
                    </AppText>
                  </View>
                </View>

                <View style={styles.divider} />

                <AppText variant="captionMedium" color="secondary" style={styles.descHeading}>
                  NOTES
                </AppText>
                <AppText variant="bodySmall" color="primary" style={styles.reviewDesc}>
                  {description}
                </AppText>
              </AppCard>

              <View style={styles.trustAgreement}>
                <Check size={15} color={theme.colors.olive} />
                <AppText variant="caption" color="secondary" style={styles.trustText}>
                  Complies with NIU Book Exchange guidelines. Prohibited items are removed.
                </AppText>
              </View>

              <View style={styles.dualNavButtons}>
                <AppButton
                  variant="outline"
                  title="Edit"
                  onPress={handleBack}
                  style={styles.halfBtn}
                  disabled={isLoading}
                />
                <AppButton
                  variant="primary"
                  title={submitButtonText}
                  onPress={handleSubmit}
                  loading={isLoading}
                  style={styles.halfBtn}
                />
              </View>

              {!isEditing && (
                <AppButton
                  variant="ghost"
                  title="Save Draft"
                  onPress={handleSaveDraft}
                  disabled={isLoading}
                  style={{ marginTop: 10 }}
                />
              )}
            </View>
          )}
        </PageTransitionView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
  },
  headerBlock: {
    backgroundColor: theme.colors.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderSubtle,
  },
  stepsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.screenPadding,
    paddingVertical: theme.spacing.sm,
  },
  stepIndicatorItem: {
    alignItems: 'center',
    gap: 3,
  },
  stepCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: theme.colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleActive: {
    backgroundColor: theme.colors.maroon,
    borderColor: theme.colors.maroon,
  },
  stepNum: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.textSecondary,
  },
  stepNumActive: {
    color: '#FFFFFF',
  },
  stepLine: {
    width: 32,
    height: 1.5,
    backgroundColor: theme.colors.border,
    marginHorizontal: 8,
    marginBottom: 14,
  },
  stepLineActive: {
    backgroundColor: theme.colors.maroon,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: theme.spacing.md,
    paddingBottom: 40,
  },
  stepContainer: {
    flex: 1,
  },
  stepTitleBlock: {
    marginBottom: theme.spacing.md,
  },
  fieldGroup: {
    marginBottom: theme.spacing.md,
  },
  labelWithGauge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  fieldLabel: {
    letterSpacing: 0.8,
    marginBottom: 6,
    fontSize: 10,
  },
  fieldLabelInline: {
    letterSpacing: 0.8,
    fontSize: 10,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  input: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: theme.fontFamilies.sans.regular,
    color: theme.colors.textPrimary,
  },
  textArea: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: theme.fontFamilies.sans.regular,
    color: theme.colors.textPrimary,
    minHeight: 88,
  },
  inputError: {
    borderColor: theme.colors.error,
  },
  fieldError: {
    color: theme.colors.error,
    marginTop: 4,
  },
  charCountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  freeNoticeBox: {
    backgroundColor: theme.colors.oliveLight,
    padding: theme.spacing.sm,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(22, 121, 75, 0.25)',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.errorLight,
    padding: theme.spacing.sm,
    borderRadius: theme.radius.md,
    marginTop: 8,
  },
  prohibitedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.errorLight,
    padding: theme.spacing.sm,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.md,
  },
  errorText: {
    flex: 1,
    color: theme.colors.error,
    lineHeight: 16,
  },
  safetyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.sm,
    borderRadius: theme.radius.md,
    marginTop: theme.spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.borderSubtle,
  },
  safetyCardText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 15,
  },
  navButtons: {
    marginTop: theme.spacing.xl,
  },
  dualNavButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: theme.spacing.xl,
  },
  halfBtn: {
    flex: 1,
  },
  reviewCard: {
    marginBottom: theme.spacing.md,
  },
  reviewHeader: {
    marginBottom: theme.spacing.sm,
  },
  reviewPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  reviewPrice: {
    fontSize: 22,
    fontWeight: '700',
  },
  reviewTitle: {
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.borderSubtle,
    marginVertical: theme.spacing.sm,
  },
  descHeading: {
    fontSize: 10,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  reviewDesc: {
    lineHeight: 18,
  },
  trustAgreement: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.sm,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.borderSubtle,
  },
  trustText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 15,
  },
});
