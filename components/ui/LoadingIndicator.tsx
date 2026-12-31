import React from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { theme } from '../../theme';
import { AppText } from './AppText';
import { KineticLoadingMark } from '../motion/BrandVisuals';

export interface LoadingIndicatorProps {
  label?: string;
  size?: 'small' | 'large';
  color?: string;
  fullScreen?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  label,
  size = 'small',
  color = theme.colors.maroon,
  fullScreen = false,
  style,
}) => {
  return (
    <View
      style={[
        styles.container,
        fullScreen && styles.fullScreen,
        style,
      ]}
    >
      <KineticLoadingMark size={size === 'large' ? 40 : 28} color={color} />
      {label ? (
        <AppText
          variant="captionMedium"
          color="secondary"
          style={styles.label}
        >
          {label}
        </AppText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.lg,
  },
  fullScreen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  label: {
    marginTop: theme.spacing.sm,
    letterSpacing: theme.letterSpacing.wide,
  },
});
