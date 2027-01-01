import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Clock, X, ArrowUpRight } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { NiuCrestMark, Reveal, ScalePressable } from '../../../components/motion';
import { theme } from '../../../theme';

export interface SearchHistoryProps {
  history: string[];
  onSelectTerm: (term: string) => void;
  onRemoveTerm: (term: string) => void;
  onClearHistory: () => void;
  suggestedSearches?: string[];
}

const DEFAULT_SUGGESTIONS = [
  "CodeSprint '26",
  'SIH Internal',
  'Central Library',
  'DBMS Korth',
  'AI/ML Group',
  'Placements',
];

export const SearchHistory: React.FC<SearchHistoryProps> = ({
  history,
  onSelectTerm,
  onRemoveTerm,
  onClearHistory,
  suggestedSearches = DEFAULT_SUGGESTIONS,
}) => {
  return (
    <View style={styles.container}>
      {history.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText variant="captionMedium" color="secondary" style={styles.kicker}>
              RECENT
            </AppText>
            <Pressable onPress={onClearHistory} hitSlop={6}>
              <AppText variant="caption" style={styles.clearText}>
                Clear
              </AppText>
            </Pressable>
          </View>

          <View style={styles.historyList}>
            {history.map((term, idx) => (
              <Reveal key={term + idx} index={idx} distance={6}>
                <View
                  style={[
                    styles.historyRow,
                    idx === history.length - 1 && { borderBottomWidth: 0 },
                  ]}
                >
                  <Pressable
                    onPress={() => onSelectTerm(term)}
                    style={styles.termPressable}
                  >
                    <Clock size={13.5} color={theme.colors.textMuted} />
                    <AppText variant="bodySmall" color="primary" numberOfLines={1} style={styles.termText}>
                      {term}
                    </AppText>
                  </Pressable>

                  <Pressable
                    onPress={() => onRemoveTerm(term)}
                    hitSlop={8}
                    style={styles.removeButton}
                    accessibilityLabel={`Remove ${term} from history`}
                  >
                    <X size={13.5} color={theme.colors.textMuted} />
                  </Pressable>
                </View>
              </Reveal>
            ))}
          </View>
        </View>
      )}

      {/* Trending Campus Topics */}
      <View style={styles.section}>
        <View style={styles.suggestedHeader}>
          <NiuCrestMark size={14} />
          <AppText variant="captionMedium" color="secondary" style={styles.kicker}>
            TRENDING
          </AppText>
        </View>

        <View style={styles.chipsWrap}>
          {suggestedSearches.map((tag, idx) => (
            <Reveal key={tag} index={idx} delay={30 + idx * 35} distance={6}>
              <ScalePressable
                onPress={() => onSelectTerm(tag)}
                pressedScale={0.95}
                contentStyle={styles.suggestedChip}
              >
                <AppText variant="caption" color="primary" style={styles.suggestedText}>
                  {tag}
                </AppText>
                <ArrowUpRight size={11.5} color={theme.colors.maroon} />
              </ScalePressable>
            </Reveal>
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: theme.spacing.sm,
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  kicker: {
    fontSize: 10,
    letterSpacing: theme.letterSpacing.wider,
  },
  clearText: {
    color: theme.colors.maroon,
    fontSize: 11,
  },
  historyList: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 2,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.borderSubtle,
  },
  termPressable: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  termText: {
    flex: 1,
  },
  removeButton: {
    padding: 2,
  },
  suggestedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: theme.spacing.sm,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  suggestedText: {
    fontSize: 12,
  },
});
