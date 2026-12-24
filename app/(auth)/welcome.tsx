import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowRight, LogIn } from 'lucide-react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { AppText } from '../../components/ui/AppText';
import { AppButton } from '../../components/ui/AppButton';
import { CollaborationMark } from '../../components/auth/CollaborationMark';
import { theme } from '../../theme';

/**
 * Welcome Screen (B)
 *
 * Requirements:
 * - CampusConnect logo & identity
 * - Tagline: "Your Campus. Your People."
 * - Subtle visual representing student collaboration
 * - Primary CTA: Get Started
 * - Secondary CTA: Login
 * - Keep the screen spacious and uncluttered
 */
export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <ScreenContainer safeTop safeBottom padded style={styles.container}>
      <View style={styles.content}>
        {/* Top Header / Branding */}
        <View style={styles.brandHeader}>
          <View style={styles.diamondOuter}>
            <View style={styles.diamondInner} />
          </View>
          <AppText variant="captionMedium" style={styles.kicker}>
            NIU CONNECT · NOIDA INTERNATIONAL UNIVERSITY
          </AppText>
        </View>

        {/* Hero Visual Area: Subtle Student Collaboration Nexus */}
        <View style={styles.visualContainer}>
          <CollaborationMark size={190} />
        </View>

        {/* Tagline & Headline */}
        <View style={styles.textContainer}>
          <AppText variant="display" serif color="primary" align="center" style={styles.title}>
            Your Campus.{'\n'}Your Community.
          </AppText>
          <AppText variant="bodySmall" color="secondary" align="center" style={styles.subtitle}>
            The official Noida International University network for hackathons, book exchange, webinars, societies, and verified student collaboration.
          </AppText>
        </View>

        {/* Action CTAs */}
        <View style={styles.actionContainer}>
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
                Preview Student Demo
              </AppText>
            </Pressable>
          </View>
        </View>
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
  diamondOuter: {
    width: 34,
    height: 34,
    borderRadius: 7,
    backgroundColor: theme.colors.maroon,
    transform: [{ rotate: '45deg' }],
    alignItems: 'center',
    justifyContent: 'center',
  },
  diamondInner: {
    width: 12,
    height: 12,
    borderRadius: 2.5,
    backgroundColor: '#FFFFFF',
  },
  kicker: {
    letterSpacing: theme.letterSpacing.wider,
    fontSize: 11,
  },
  visualContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.sm,
  },
  textContainer: {
    paddingHorizontal: theme.spacing.md,
    alignItems: 'center',
  },
  title: {
    marginBottom: theme.spacing.sm,
    lineHeight: 34,
  },
  subtitle: {
    maxWidth: 290,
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

