import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Heart,
  Send,
  Search,
  Bell,
  CheckCircle2,
  Calendar,
  Layers,
} from 'lucide-react-native';
import {
  AppText,
  AppButton,
  AppInput,
  AppCard,
  AppAvatar,
  AppBadge,
  AppHeader,
  IconButton,
  Divider,
  LoadingIndicator,
} from '../components/ui';
import { CollaborationMark } from '../components/auth/CollaborationMark';
import {
  NiuCrestMark,
  KineticPulseDot,
  AnimatedDonutGauge,
  AnimatedProgressBar,
  AnimatedCounter,
  HolographicSheen,
  ArchitecturalGridBackdrop,
  Reveal,
} from '../components/motion';
import { theme } from '../theme';

export default function ShowcaseScreen() {
  const router = useRouter();
  const [inputValue, setInputValue] = useState('');
  const [buttonLoading, setButtonLoading] = useState(false);

  return (
    <View style={styles.root}>
      <AppHeader
        title="Design System"
        subtitle="NIU Connect Tokens & Motion"
        serifTitle
        showBack
        onBack={() => router.back()}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Brand Identity & Kinetic Marks */}
        <Reveal delay={30} distance={10} style={styles.section}>
          <AppText variant="captionMedium" color="secondary" style={styles.sectionKicker}>
            BRAND MARKS & MOTION
          </AppText>
          <AppText variant="h2" serif color="primary" style={styles.sectionHeading}>
            NIU Architectural Kinetics
          </AppText>

          <View style={styles.motionHeroCard}>
            <ArchitecturalGridBackdrop opacity={0.055} />
            <HolographicSheen tint="rgba(100, 20, 38, 0.06)" />
            <View style={styles.motionHeroRow}>
              <View style={styles.markTile}>
                <NiuCrestMark size={52} animated />
                <AppText variant="captionMedium" color="secondary" style={{ marginTop: 8 }}>
                  Crest Seal
                </AppText>
              </View>
              <View style={styles.markTile}>
                <CollaborationMark size={96} />
                <AppText variant="captionMedium" color="secondary" style={{ marginTop: 4 }}>
                  Orbital Nexus
                </AppText>
              </View>
              <View style={styles.markTile}>
                <AnimatedDonutGauge percent={86} size={86} strokeWidth={7} label="86%" />
                <AppText variant="captionMedium" color="secondary" style={{ marginTop: 6 }}>
                  Telemetry Ring
                </AppText>
              </View>
            </View>

            <View style={styles.motionMetricsRow}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <KineticPulseDot size={6} color={theme.colors.maroon} />
                    <AppText variant="captionMedium" color="primary">
                      Live Campus Telemetry
                    </AppText>
                  </View>
                  <AnimatedCounter
                    value={4862}
                    suffix=" Scholars"
                    variant="bodyMedium"
                    serif={false}
                    style={{ color: theme.colors.maroon, fontSize: 12 }}
                  />
                </View>
                <AnimatedProgressBar percent={86} height={5} />
              </View>
            </View>
          </View>
        </Reveal>

        <Divider spacing="md" />

        {/* Color Palette Verification */}
        <Reveal delay={90} distance={10} style={styles.section}>
          <AppText variant="captionMedium" color="secondary" style={styles.sectionKicker}>
            COLOR ARCHITECTURE
          </AppText>
          <AppText variant="h2" serif color="primary" style={styles.sectionHeading}>
            NIU Luxury-Academic Palette
          </AppText>

          <View style={styles.swatchGrid}>
            <View style={[styles.swatchItem, { backgroundColor: theme.colors.background }]}>
              <AppText variant="captionMedium" color="primary">#F7F7F9</AppText>
              <AppText variant="caption" color="secondary">Canvas</AppText>
            </View>
            <View style={[styles.swatchItem, { backgroundColor: theme.colors.maroon }]}>
              <AppText variant="captionMedium" color="inverse">#641426</AppText>
              <AppText variant="caption" color="inverse">Deep Maroon</AppText>
            </View>
            <View style={[styles.swatchItem, { backgroundColor: theme.colors.burgundy }]}>
              <AppText variant="captionMedium" color="inverse">#861E35</AppText>
              <AppText variant="caption" color="inverse">Burgundy</AppText>
            </View>
            <View style={[styles.swatchItem, { backgroundColor: theme.colors.surface }]}>
              <AppText variant="captionMedium" color="primary">#E8E8EC</AppText>
              <AppText variant="caption" color="secondary">Light Silver</AppText>
            </View>
            <View style={[styles.swatchItem, { backgroundColor: theme.colors.card }]}>
              <AppText variant="captionMedium" color="primary">#FFFFFF</AppText>
              <AppText variant="caption" color="secondary">Card Surface</AppText>
            </View>
            <View style={[styles.swatchItem, { backgroundColor: theme.colors.textPrimary }]}>
              <AppText variant="captionMedium" color="inverse">#202027</AppText>
              <AppText variant="caption" color="inverse">Primary Ink</AppText>
            </View>
          </View>
        </Reveal>

        <Divider spacing="md" />

        {/* Typography System */}
        <Reveal delay={140} distance={10} style={styles.section}>
          <AppText variant="captionMedium" color="secondary" style={styles.sectionKicker}>
            TYPOGRAPHY
          </AppText>
          <AppText variant="h2" serif color="primary" style={styles.sectionHeading}>
            DM Sans & Editorial Lora
          </AppText>

          <View style={styles.typeBlock}>
            <AppText variant="display" color="primary">Display 28px Bold</AppText>
            <AppText variant="h1" serif color="primary">H1 Lora 24px Editorial</AppText>
            <AppText variant="h2" color="primary">H2 DM Sans 20px SemiBold</AppText>
            <AppText variant="h3" color="primary">H3 DM Sans 17px SemiBold</AppText>
            <AppText variant="body" color="primary">Body 15px — Crisp, editorial legibility.</AppText>
            <AppText variant="captionMedium" color="muted">CAPTION 12PX TRACKED</AppText>
            <AppText variant="editorialItalic" color="maroon">“Noida International University · Campus Discourse.”</AppText>
          </View>
        </Reveal>

        <Divider spacing="md" />

        {/* AppButton Showcase */}
        <Reveal delay={190} distance={10} style={styles.section}>
          <AppText variant="captionMedium" color="secondary" style={styles.sectionKicker}>
            TACTILE CONTROLS
          </AppText>
          <AppText variant="h2" serif color="primary" style={styles.sectionHeading}>
            Spring-Physics Buttons
          </AppText>

          <View style={styles.componentGroup}>
            <AppButton
              title="Primary Deep Maroon"
              variant="primary"
              onPress={() => setButtonLoading(!buttonLoading)}
            />
            <AppButton
              title="Burgundy Action"
              variant="olive"
              trailingIcon={<Calendar size={16} color={theme.colors.textInverse} />}
            />
            <AppButton title="Secondary Silver" variant="secondary" />
            <AppButton title="Outline Hairline" variant="outline" />
            <AppButton
              title="Interactive Loader"
              variant="primary"
              loading={buttonLoading}
              onPress={() => setButtonLoading(false)}
            />
          </View>
        </Reveal>

        <Divider spacing="md" />

        {/* AppInput Showcase */}
        <View style={styles.section}>
          <AppText variant="captionMedium" color="secondary" style={styles.sectionKicker}>
            FORM INPUTS
          </AppText>
          <AppText variant="h2" serif color="primary" style={styles.sectionHeading}>
            Focus-Sweep Inputs
          </AppText>

          <View style={styles.componentGroup}>
            <AppInput
              label="NIU Institutional Email"
              placeholder="student@niu.edu.in"
              value={inputValue}
              onChangeText={setInputValue}
              helperText="Tap to preview animated maroon focus sweep."
            />

            <AppInput
              label="Campus Search"
              placeholder="Search hackathons, books, clubs..."
              leadingIcon={
                <Search
                  size={18}
                  color={theme.colors.textMuted}
                  strokeWidth={theme.icons.strokeWidth.default}
                />
              }
            />

            <AppInput
              label="Validation State"
              placeholder="NIU-24-14789"
              defaultValue="INVALID"
              error="ERP ID must follow NIU-YY-XXXXX format."
            />
          </View>
        </View>

        <Divider spacing="md" />

        {/* AppAvatar & AppBadge & IconButtons */}
        <View style={styles.section}>
          <AppText variant="captionMedium" color="secondary" style={styles.sectionKicker}>
            IDENTITY & STATUS
          </AppText>
          <AppText variant="h2" serif color="primary" style={styles.sectionHeading}>
            Avatars, Badges & Loaders
          </AppText>

          <View style={styles.avatarRow}>
            <AppAvatar name="Uttamraj Singh" size="xs" />
            <AppAvatar name="Rohan Verma" size="sm" />
            <AppAvatar name="Sneha Patil" size="md" />
            <AppAvatar name="Priya Sharma" size="lg" borderColor={theme.colors.maroon} />
            <AppAvatar name="Aarav Mishra" size="xl" borderColor={theme.colors.burgundy} />
          </View>

          <View style={[styles.badgeWrap, { marginTop: 14 }]}>
            <AppBadge label="VERIFIED ERP" variant="maroon" size="md" dot />
            <AppBadge label="OFFICIAL SOCIETY" variant="olive" size="md" dot />
            <AppBadge label="SET · AI/ML" variant="neutral" size="md" />
            <AppBadge label="BOOK EXCHANGE" variant="outline" size="md" />
          </View>

          <View style={[styles.iconButtonRow, { marginTop: 14 }]}>
            <IconButton
              icon={<Heart size={18} color={theme.colors.maroon} />}
              variant="default"
              accessibilityLabel="Like"
            />
            <IconButton
              icon={<Bell size={18} color={theme.colors.textPrimary} />}
              variant="surface"
              accessibilityLabel="Notifications"
            />
            <IconButton
              icon={<Send size={18} color={theme.colors.textInverse} />}
              variant="maroon"
              accessibilityLabel="Send"
            />
            <IconButton
              icon={<CheckCircle2 size={18} color={theme.colors.textInverse} />}
              variant="olive"
              shape="square"
              accessibilityLabel="Verified"
            />
            <IconButton
              icon={<Layers size={18} color={theme.colors.textSecondary} />}
              variant="ghost"
              accessibilityLabel="Layers"
            />
          </View>

          <AppCard variant="default" padding="md" style={{ marginTop: 16 }}>
            <LoadingIndicator label="SYNCHRONIZING NIU CAMPUS INDEX..." />
          </AppCard>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scroll: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingBottom: theme.spacing.massive,
  },
  section: {
    paddingVertical: theme.spacing.sm,
  },
  sectionKicker: {
    letterSpacing: theme.letterSpacing.wider,
    marginBottom: 4,
    fontSize: 11,
  },
  sectionHeading: {
    marginBottom: theme.spacing.md,
  },
  motionHeroCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 18,
    overflow: 'hidden',
    position: 'relative',
    gap: 16,
  },
  motionHeroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    gap: 8,
  },
  markTile: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  motionMetricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderSubtle,
  },
  swatchGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  swatchItem: {
    width: '30.5%',
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    minHeight: 70,
    justifyContent: 'space-between',
  },
  typeBlock: {
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  componentGroup: {
    gap: theme.spacing.sm,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  badgeWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  iconButtonRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    alignItems: 'center',
  },
});
