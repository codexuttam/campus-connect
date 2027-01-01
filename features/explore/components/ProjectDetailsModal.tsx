import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  ScrollView,
  Image,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X, Bookmark, Check, ArrowRight } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { AppBadge } from '../../../components/ui/AppBadge';
import { AppButton } from '../../../components/ui/AppButton';
import { AppAvatar } from '../../../components/ui/AppAvatar';
import { IconButton } from '../../../components/ui/IconButton';
import { AnimatedProgressBar, Reveal } from '../../../components/motion';
import { useUIStore } from '../../../store/useUIStore';
import { Project } from '../types';
import { theme } from '../../../theme';

export interface ProjectDetailsModalProps {
  project: Project | null;
  visible: boolean;
  onClose: () => void;
  onBookmark: () => void;
}

const APPLIED_PROJECTS_KEY = 'niuconnect.appliedProjects.v1';

export const ProjectDetailsModal: React.FC<ProjectDetailsModalProps> = ({
  project,
  visible,
  onClose,
  onBookmark,
}) => {
  const insets = useSafeAreaInsets();
  const [appliedIds, setAppliedIds] = useState<string[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(APPLIED_PROJECTS_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setAppliedIds(parsed);
        }
      })
      .catch(() => {});
  }, [visible]);

  if (!visible || !project) return null;

  const isApplied = appliedIds.includes(project.id);
  const rosterPct = Math.min(
    100,
    Math.round((project.teamSize / Math.max(project.maxTeamSize, 1)) * 100)
  );

  const handleApply = () => {
    if (isApplied) return;
    const next = [...appliedIds, project.id];
    setAppliedIds(next);
    AsyncStorage.setItem(APPLIED_PROJECTS_KEY, JSON.stringify(next)).catch(() => {});
    useUIStore
      .getState()
      .showToast(`Application sent to ${project.creator.fullName.split(' ')[0]}`, 'success');
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.container,
          {
            paddingTop: Platform.OS === 'ios' ? Math.max(insets.top, 16) : 16,
            paddingBottom: insets.bottom + 12,
          },
        ]}
      >
        <View style={styles.header}>
          <AppText variant="captionMedium" color="secondary" style={styles.kicker}>
            NIU LABS
          </AppText>
          <IconButton
            icon={<X size={20} color={theme.colors.textPrimary} />}
            variant="surface"
            size="sm"
            onPress={onClose}
            accessibilityLabel="Close project details"
          />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Reveal distance={10} scaleIn>
            <View style={styles.imageBox}>
              <Image
                source={{ uri: project.thumbnail }}
                style={styles.thumbnail}
                resizeMode="cover"
              />
              <View style={styles.categoryBadge}>
                <AppBadge label={project.category} variant="maroon" size="sm" />
              </View>
              {project.isSeekingTeammates && (
                <View style={styles.seekingBadge}>
                  <AppBadge label="Open Roles" variant="olive" size="sm" live />
                </View>
              )}
            </View>
          </Reveal>

          <View style={styles.titleSection}>
            <View style={styles.titleRow}>
              <AppText variant="h1" serif color="primary" style={styles.title}>
                {project.title}
              </AppText>
              <IconButton
                icon={
                  <Bookmark
                    size={20}
                    color={project.isBookmarked ? theme.colors.maroon : theme.colors.textMuted}
                    fill={project.isBookmarked ? theme.colors.maroon : 'transparent'}
                  />
                }
                variant="ghost"
                size="sm"
                onPress={onBookmark}
                accessibilityLabel={project.isBookmarked ? 'Remove bookmark' : 'Bookmark project'}
              />
            </View>
            <AppText variant="body" color="secondary" style={styles.tagline}>
              {project.tagline}
            </AppText>
          </View>

          {/* Lead & Animated Team Roster Bar */}
          <View style={styles.creatorBar}>
            <View style={styles.creatorTopRow}>
              <AppAvatar
                name={project.creator.fullName}
                size="md"
                style={{ backgroundColor: theme.colors.maroon }}
              />
              <View style={styles.creatorMeta}>
                <AppText variant="captionMedium" color="secondary" style={styles.creatorKicker}>
                  LEAD
                </AppText>
                <AppText variant="bodyMedium" color="primary">
                  {project.creator.fullName}
                </AppText>
                <AppText variant="caption" color="secondary">
                  {project.creator.courseOrBranch}
                </AppText>
              </View>
            </View>

            <View style={styles.rosterBlock}>
              <View style={styles.rosterHeader}>
                <AppText variant="caption" color="secondary">
                  Team roster
                </AppText>
                <AppText variant="captionMedium" style={{ color: theme.colors.maroon }}>
                  {project.teamSize} / {project.maxTeamSize} filled
                </AppText>
              </View>
              <AnimatedProgressBar percent={rosterPct} height={4.5} />
            </View>
          </View>

          <View style={styles.section}>
            <AppText variant="captionMedium" color="secondary" style={styles.sectionTitle}>
              OVERVIEW
            </AppText>
            <AppText variant="body" color="primary" style={styles.descText}>
              {project.description}
            </AppText>
          </View>

          <View style={styles.section}>
            <AppText variant="captionMedium" color="secondary" style={styles.sectionTitle}>
              STACK
            </AppText>
            <View style={styles.chipsRow}>
              {project.technologies.map((tech, idx) => (
                <AppBadge key={idx} label={tech} variant="neutral" size="sm" />
              ))}
            </View>
          </View>

          {project.seekingRoles && project.seekingRoles.length > 0 && (
            <View style={styles.section}>
              <AppText variant="captionMedium" color="secondary" style={styles.sectionTitle}>
                OPEN ROLES
              </AppText>
              <View style={styles.rolesList}>
                {project.seekingRoles.map((role, idx) => (
                  <View key={idx} style={styles.roleItem}>
                    <View style={styles.roleDiamond} />
                    <AppText variant="bodySmallMedium" color="primary">
                      {role}
                    </AppText>
                  </View>
                ))}
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <AppButton
            title={
              isApplied
                ? 'Requested'
                : project.isSeekingTeammates
                ? 'Request to Join'
                : 'Contact Lead'
            }
            variant={isApplied ? 'secondary' : 'primary'}
            size="lg"
            fullWidth
            trailingIcon={
              isApplied ? (
                <Check size={16} color={theme.colors.textPrimary} />
              ) : (
                <ArrowRight size={16} color={theme.colors.textInverse} />
              )
            }
            onPress={handleApply}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.screenPadding,
    paddingBottom: theme.spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderSubtle,
  },
  kicker: {
    fontSize: 10,
    letterSpacing: theme.letterSpacing.wider,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl,
  },
  imageBox: {
    position: 'relative',
    width: '100%',
    height: 176,
    borderRadius: theme.radius.card,
    overflow: 'hidden',
    backgroundColor: theme.colors.surface,
    marginBottom: theme.spacing.lg,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  categoryBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
  },
  seekingBadge: {
    position: 'absolute',
    bottom: 10,
    left: 10,
  },
  titleSection: {
    marginBottom: theme.spacing.lg,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  title: {
    flex: 1,
    lineHeight: 28,
  },
  tagline: {
    lineHeight: 21,
    marginTop: 4,
  },
  creatorBar: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.xl,
    gap: 12,
  },
  creatorTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  creatorMeta: {
    marginLeft: theme.spacing.sm,
    flex: 1,
  },
  creatorKicker: {
    fontSize: 9,
    letterSpacing: theme.letterSpacing.wider,
    marginBottom: 1,
  },
  rosterBlock: {
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.borderSubtle,
    gap: 5,
  },
  rosterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: 10,
    letterSpacing: theme.letterSpacing.wider,
    marginBottom: theme.spacing.sm,
  },
  descText: {
    lineHeight: 22,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  rolesList: {
    gap: 8,
  },
  roleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: theme.colors.card,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm + 2,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  roleDiamond: {
    width: 6,
    height: 6,
    backgroundColor: theme.colors.maroon,
    transform: [{ rotate: '45deg' }],
  },
  footer: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: theme.spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.borderSubtle,
  },
});
