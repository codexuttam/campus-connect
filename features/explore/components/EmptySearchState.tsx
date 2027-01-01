import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SearchX, AlertCircle } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { AppButton } from '../../../components/ui/AppButton';
import { Reveal, NiuCrestMark } from '../../../components/motion';
import { theme } from '../../../theme';

export interface EmptySearchStateProps {
  type?: 'no_results' | 'error' | 'initial';
  query?: string;
  onResetQuery?: () => void;
  onRetry?: () => void;
}

export const EmptySearchState: React.FC<EmptySearchStateProps> = ({
  type = 'no_results',
  query = '',
  onResetQuery,
  onRetry,
}) => {
  if (type === 'error') {
    return (
      <Reveal distance={10} scaleIn style={styles.container}>
        <View style={styles.iconCircle}>
          <AlertCircle size={24} color={theme.colors.error} />
        </View>
        <AppText variant="h3" serif color="primary" align="center" style={styles.title}>
          Connection Unavailable
        </AppText>
        <AppText variant="bodySmall" color="secondary" align="center" style={styles.desc}>
          Unable to reach the campus directory.
        </AppText>
        {onRetry ? (
          <AppButton
            title="Retry"
            variant="outline"
            size="sm"
            onPress={onRetry}
            style={styles.actionButton}
          />
        ) : null}
      </Reveal>
    );
  }

  if (type === 'no_results') {
    return (
      <Reveal distance={10} scaleIn style={styles.container}>
        <View style={styles.iconCircle}>
          <SearchX size={24} color={theme.colors.textMuted} />
        </View>
        <AppText variant="h3" serif color="primary" align="center" style={styles.title}>
          No Matches
        </AppText>
        <AppText variant="bodySmall" color="secondary" align="center" style={styles.desc}>
          {query ? `Nothing matched “${query}”.` : 'Broaden your filters.'}
        </AppText>
        {onResetQuery ? (
          <AppButton
            title="Clear"
            variant="secondary"
            size="sm"
            onPress={onResetQuery}
            style={styles.actionButton}
          />
        ) : null}
      </Reveal>
    );
  }

  return (
    <Reveal distance={10} scaleIn style={styles.container}>
      <View style={styles.iconCircle}>
        <NiuCrestMark size={26} />
      </View>
      <AppText variant="h3" serif color="primary" align="center" style={styles.title}>
        NIU Campus Index
      </AppText>
      <AppText variant="bodySmall" color="secondary" align="center" style={styles.desc}>
        Scholars, open labs, books & societies.
      </AppText>
    </Reveal>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: theme.spacing.massive,
    paddingHorizontal: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 54,
    height: 54,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
  },
  title: {
    marginBottom: 4,
  },
  desc: {
    maxWidth: 250,
    lineHeight: 18,
  },
  actionButton: {
    marginTop: theme.spacing.md,
  },
});
