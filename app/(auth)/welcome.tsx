import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowRight, LogIn } from 'lucide-react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { AppText } from '../../components/ui/AppText';
import { AppButton } from '../../components/ui/AppButton';
import { CollaborationMark } from '../../components/auth/CollaborationMark';
import {
  NiuCrestMark,
  ArchitecturalGridBackdrop,
  Reveal,
} from '../../components/motion';
import { theme } from '../../theme';

/**
 * Welcome Screen
 *
 * Gallery-grade editorial composition: bespoke kinetic orbital mark,
 * restrained serif statement, and clean dual CTAs.
 */
export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <ScreenContainer safeTop safeBottom padded style={styles.container}>
      <ArchitecturalGridBackdrop opacity={0.045} />

      <View style={styles.content}>
        {/* Top Institutional Identity */}
        <Reveal delay={40} distance={8} style={styles.brandHeader}>
          <NiuCrestMark size={34} />
          <AppText variant="captionMedium" color="secondary" style={styles.kicker}>
            NIU CONNECT · GREATER NOIDA
          </AppText>
        </Reveal>

        {/* Centerpiece: Kinetic Student Collaboration Orbital Diagram */}
        <Reveal delay={130} distance={10} scaleIn style={styles.visualContainer}>
          <CollaborationMark size={206} />
        </Reveal>

        {/* Editorial Headline — crisp, scannable, non-verbose */}
        <Reveal delay={220} distance={10} style={styles.textContainer}>
          <AppText variant="display" serif color="primary" align="center" style={styles.title}>
            Your Campus.{'\n'}Your Community.
          </AppText>
          <View style={styles.editorialRule} />
          <AppText variant="bodySmall" color="secondary" align="center" style={styles.subtitle}>
            Verified student network for hackathons, societies, and book exchange.
          </AppText>
        </Reveal>

        {/* Primary & Secondary Actions */}
        <Reveal delay={310} distance={10} style={styles.actionContainer}>
          <AppButton
            title="Get Started"
            variant="primary"
            size="lg"
            fullWidth
            trailingIcon={
              <ArrowRight
                size={16}
                color={theme.colors.textInverse}
                strokeWidth={theme.icons.strokeWidth.bold}
              />
            }
            onPress={() => router.push('/(auth)/register')}
            style={styles.primaryButton}
          />

          <AppButton
            title="Log In"
            variant="secondary"
            size="lg"
            fullWidth
            leadingIcon={
              <LogIn
                size={16}
                color={theme.colors.textPrimary}
                strokeWidth={theme.icons.strokeWidth.default}
              />
            }
            onPress={() => router.push('/(auth)/login')}
          />

          <View style={styles.previewLinksRow}>
            <Pressable onPress={() => router.push('/landing')} hitSlop={8}>
              <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                Public Website →
              </AppText>
            </Pressable>
            <AppText variant="caption" color="muted">
              ·
            </AppText>
            <Pressable onPress={() => router.push('/(tabs)')} hitSlop={8}>
              <AppText variant="captionMedium" color="secondary">
                Student Demo
              </AppText>
            </Pressable>
          </View>
        </Reveal>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.lg,
  },
  brandHeader: {
    alignItems: 'center',
    paddingTop: theme.spacing.xs,
    gap: 10,
  },
  kicker: {
    letterSpacing: 1.6,
    fontSize: 10.5,
  },
  visualContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.xs,
  },
  textContainer: {
    paddingHorizontal: theme.spacing.md,
    alignItems: 'center',
  },
  title: {
    lineHeight: 35,
    letterSpacing: -0.5,
  },
  editorialRule: {
    width: 28,
    height: 2,
    borderRadius: 1,
    backgroundColor: theme.colors.maroon,
    marginVertical: theme.spacing.md,
  },
  subtitle: {
    maxWidth: 270,
    lineHeight: 19,
  },
  actionContainer: {
    width: '100%',
    paddingBottom: theme.spacing.xs,
  },
  primaryButton: {
    marginBottom: theme.spacing.md,
  },
  previewLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 14,
  },
});
