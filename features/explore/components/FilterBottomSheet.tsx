import React, { useState } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X, Check, RotateCcw } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { AppButton } from '../../../components/ui/AppButton';
import { IconButton } from '../../../components/ui/IconButton';
import { AnimatedChip } from '../../../components/motion';
import { DiscoveryFilters } from '../types';
import { theme } from '../../../theme';

export interface FilterBottomSheetProps {
  visible: boolean;
  filters: DiscoveryFilters;
  onApply: (filters: DiscoveryFilters) => void;
  onReset: () => void;
  onClose: () => void;
}

const POPULAR_SKILLS = [
  'Python',
  'PyTorch',
  'React Native',
  'TypeScript',
  'FastAPI',
  'Figma',
  'ESP32 / IoT',
  'DBMS / SQL',
  'LangChain',
  'Robotics',
];

const POPULAR_BRANCHES = [
  'CSE (AI/ML)',
  'CSE',
  'IT',
  'ECE',
  'BBA / MBA',
  'BA LLB',
  'Medical Sciences',
];

const GRAD_YEARS = ['All', '2026', '2027', '2028', '2029'];

export const FilterBottomSheet: React.FC<FilterBottomSheetProps> = ({
  visible,
  filters,
  onApply,
  onReset,
  onClose,
}) => {
  const insets = useSafeAreaInsets();

  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    filters.selectedSkills || []
  );
  const [selectedBranch, setSelectedBranch] = useState<string | undefined>(
    filters.branch
  );
  const [selectedYear, setSelectedYear] = useState<string | undefined>(
    filters.graduationYear
  );
  const [onlySeekingTeammates, setOnlySeekingTeammates] = useState<boolean>(
    Boolean(filters.onlySeekingTeammates)
  );
  const [onlyOfficialSocieties, setOnlyOfficialSocieties] = useState<boolean>(
    Boolean(filters.onlyOfficialSocieties)
  );

  const toggleSkill = (skill: string) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter((s) => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const handleApply = () => {
    onApply({
      ...filters,
      selectedSkills,
      branch: selectedBranch,
      graduationYear: selectedYear === 'All' ? undefined : selectedYear,
      onlySeekingTeammates,
      onlyOfficialSocieties,
    });
    onClose();
  };

  const handleReset = () => {
    setSelectedSkills([]);
    setSelectedBranch(undefined);
    setSelectedYear(undefined);
    setOnlySeekingTeammates(false);
    setOnlyOfficialSocieties(false);
    onReset();
    onClose();
  };

  const activeCount =
    selectedSkills.length +
    (selectedBranch ? 1 : 0) +
    (selectedYear && selectedYear !== 'All' ? 1 : 0) +
    (onlySeekingTeammates ? 1 : 0) +
    (onlyOfficialSocieties ? 1 : 0);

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
          <View>
            <AppText variant="captionMedium" color="secondary" style={styles.kicker}>
              NIU DIRECTORY
            </AppText>
            <View style={styles.titleRow}>
              <AppText variant="h2" serif color="primary">
                Filters
              </AppText>
              {activeCount > 0 ? (
                <View style={styles.countBadge}>
                  <AppText variant="captionMedium" style={styles.countText}>
                    {activeCount}
                  </AppText>
                </View>
              ) : null}
            </View>
          </View>

          <IconButton
            icon={<X size={20} color={theme.colors.textPrimary} />}
            variant="surface"
            size="sm"
            onPress={onClose}
            accessibilityLabel="Close filters"
          />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.section}>
            <AppText variant="captionMedium" color="secondary" style={styles.sectionTitle}>
              SKILLS
            </AppText>
            <View style={styles.chipsWrap}>
              {POPULAR_SKILLS.map((skill) => (
                <AnimatedChip
                  key={skill}
                  label={skill}
                  compact
                  selected={selectedSkills.includes(skill)}
                  onPress={() => toggleSkill(skill)}
                />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <AppText variant="captionMedium" color="secondary" style={styles.sectionTitle}>
              NIU SCHOOL / BRANCH
            </AppText>
            <View style={styles.chipsWrap}>
              {POPULAR_BRANCHES.map((b) => {
                const isSelected = selectedBranch === b;
                return (
                  <AnimatedChip
                    key={b}
                    label={b}
                    compact
                    selected={isSelected}
                    onPress={() => setSelectedBranch(isSelected ? undefined : b)}
                  />
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <AppText variant="captionMedium" color="secondary" style={styles.sectionTitle}>
              COHORT
            </AppText>
            <View style={styles.chipsWrap}>
              {GRAD_YEARS.map((y) => {
                const isSelected = selectedYear === y || (!selectedYear && y === 'All');
                return (
                  <AnimatedChip
                    key={y}
                    label={y}
                    compact
                    selected={isSelected}
                    onPress={() => setSelectedYear(y)}
                  />
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <AppText variant="captionMedium" color="secondary" style={styles.sectionTitle}>
              CRITERIA
            </AppText>

            <Pressable
              onPress={() => setOnlySeekingTeammates(!onlySeekingTeammates)}
              style={styles.toggleRow}
            >
              <AppText variant="bodySmallMedium" color="primary" style={{ flex: 1 }}>
                Open Project Roles Only
              </AppText>
              <View
                style={[
                  styles.checkbox,
                  onlySeekingTeammates && styles.checkboxActive,
                ]}
              >
                {onlySeekingTeammates ? (
                  <Check size={12} color="#FFFFFF" strokeWidth={3} />
                ) : null}
              </View>
            </Pressable>

            <Pressable
              onPress={() => setOnlyOfficialSocieties(!onlyOfficialSocieties)}
              style={styles.toggleRow}
            >
              <AppText variant="bodySmallMedium" color="primary" style={{ flex: 1 }}>
                Official NIU Societies Only
              </AppText>
              <View
                style={[
                  styles.checkbox,
                  onlyOfficialSocieties && styles.checkboxActive,
                ]}
              >
                {onlyOfficialSocieties ? (
                  <Check size={12} color="#FFFFFF" strokeWidth={3} />
                ) : null}
              </View>
            </Pressable>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <AppButton
            title="Reset"
            variant="secondary"
            size="md"
            leadingIcon={<RotateCcw size={14} color={theme.colors.textPrimary} />}
            onPress={handleReset}
            style={styles.resetButton}
          />

          <AppButton
            title={`Apply${activeCount > 0 ? ` (${activeCount})` : ''}`}
            variant="primary"
            size="md"
            onPress={handleApply}
            style={styles.applyButton}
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
    marginBottom: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  countBadge: {
    backgroundColor: theme.colors.maroon,
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: theme.radius.full,
  },
  countText: {
    color: '#FFFFFF',
    fontSize: 11,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl,
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: 10,
    letterSpacing: theme.letterSpacing.wider,
    marginBottom: theme.spacing.sm,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.sm,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: theme.radius.xs,
    borderWidth: 1.4,
    borderColor: theme.colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: {
    backgroundColor: theme.colors.maroon,
    borderColor: theme.colors.maroon,
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: theme.spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.borderSubtle,
  },
  resetButton: {
    flex: 1,
  },
  applyButton: {
    flex: 1.8,
  },
});
