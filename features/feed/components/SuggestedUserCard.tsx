import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { UserPlus, UserCheck } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { AppCard } from '../../../components/ui/AppCard';
import { AppAvatar } from '../../../components/ui/AppAvatar';
import { AppButton } from '../../../components/ui/AppButton';
import { Reveal } from '../../../components/motion';
import { useUIStore } from '../../../store/useUIStore';
import { ConnectionSuggestion } from '../types';
import { theme } from '../../../theme';

export interface SuggestedUserSectionProps {
  suggestions: ConnectionSuggestion[];
  onToggleConnect: (id: string) => void;
}

export const SuggestedUserSection: React.FC<SuggestedUserSectionProps> = ({
  suggestions,
  onToggleConnect,
}) => {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <AppText variant="captionMedium" color="secondary" style={styles.sectionKicker}>
          COHORT PEERS
        </AppText>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollList}
      >
        {suggestions.map((item, idx) => (
          <Reveal key={item.id} index={idx} delay={30 + idx * 45} distance={8}>
            <AppCard variant="default" padding="sm" style={styles.card}>
              <View style={styles.cardContent}>
                <AppAvatar
                  name={item.user.fullName}
                  size="md"
                  style={{
                    backgroundColor:
                      item.user.avatarPreset === 'olive'
                        ? theme.colors.olive
                        : theme.colors.maroon,
                  }}
                />
                <AppText
                  variant="bodySmallMedium"
                  color="primary"
                  numberOfLines={1}
                  align="center"
                  style={styles.name}
                >
                  {item.user.fullName}
                </AppText>
                <AppText
                  variant="caption"
                  color="secondary"
                  numberOfLines={1}
                  align="center"
                  style={styles.branch}
                >
                  {item.user.courseOrBranch}
                </AppText>
                <AppText variant="caption" color="muted" align="center" style={styles.mutual}>
                  {item.mutualCount} mutuals
                </AppText>

                <AppButton
                  title={item.isConnected ? 'Connected' : 'Connect'}
                  variant={item.isConnected ? 'secondary' : 'primary'}
                  size="sm"
                  fullWidth
                  leadingIcon={
                    item.isConnected ? (
                      <UserCheck size={12} color={theme.colors.textPrimary} />
                    ) : (
                      <UserPlus size={12} color={theme.colors.textInverse} />
                    )
                  }
                  onPress={() => {
                    onToggleConnect(item.id);
                    if (!item.isConnected) {
                      useUIStore
                        .getState()
                        .showToast(`Connected with ${item.user.fullName.split(' ')[0]}`, 'success');
                    }
                  }}
                  style={styles.connectButton}
                />
              </View>
            </AppCard>
          </Reveal>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: theme.spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  sectionKicker: {
    fontSize: 10,
    letterSpacing: theme.letterSpacing.wider,
  },
  scrollList: {
    gap: 10,
  },
  card: {
    width: 140,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardContent: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  name: {
    marginTop: 6,
    width: '100%',
  },
  branch: {
    fontSize: 11,
    marginTop: 2,
    width: '100%',
  },
  mutual: {
    fontSize: 10,
    marginTop: 2,
    marginBottom: 8,
  },
  connectButton: {
    height: 32,
    paddingHorizontal: 8,
  },
});
