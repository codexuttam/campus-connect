import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { theme } from '../../theme';
import { AppText } from './AppText';
import { KineticPulseDot } from '../motion/BrandVisuals';
import { BadgeVariant, BadgeSize } from '../../types/theme';

export interface AppBadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: React.ReactNode;
  dot?: boolean;
  live?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const AppBadge: React.FC<AppBadgeProps> = ({
  label,
  variant = 'maroon',
  size = 'md',
  icon,
  dot = false,
  live = false,
  style,
}) => {
  const variantConfig = getVariantConfig(variant);
  const sizeConfig = sizeConfigs[size];

  return (
    <View
      style={[
        styles.container,
        variantConfig.container,
        sizeConfig.container,
        style,
      ]}
    >
      {live ? (
        <View style={styles.liveWrap}>
          <KineticPulseDot size={5} color={variantConfig.textColor} />
        </View>
      ) : dot ? (
        <View
          style={[
            styles.dot,
            { backgroundColor: variantConfig.textColor },
          ]}
        />
      ) : icon ? (
        <View style={styles.icon}>{icon}</View>
      ) : null}

      <AppText
        variant="badge"
        style={[
          styles.text,
          { color: variantConfig.textColor, fontSize: sizeConfig.fontSize },
        ]}
      >
        {label}
      </AppText>
    </View>
  );
};

const getVariantConfig = (variant: BadgeVariant) => {
  switch (variant) {
    case 'olive':
      return {
        container: {
          backgroundColor: theme.colors.oliveLight,
          borderColor: 'rgba(134, 30, 53, 0.25)',
          borderWidth: StyleSheet.hairlineWidth,
        },
        textColor: theme.colors.oliveDark,
      };
    case 'neutral':
      return {
        container: {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderWidth: StyleSheet.hairlineWidth,
        },
        textColor: theme.colors.textSecondary,
      };
    case 'outline':
      return {
        container: {
          backgroundColor: 'transparent',
          borderColor: theme.colors.borderStrong,
          borderWidth: 1,
        },
        textColor: theme.colors.textPrimary,
      };
    case 'maroon':
    default:
      return {
        container: {
          backgroundColor: theme.colors.maroonLight,
          borderColor: 'rgba(100, 20, 38, 0.26)',
          borderWidth: StyleSheet.hairlineWidth,
        },
        textColor: theme.colors.maroon,
      };
  }
};

const sizeConfigs = {
  sm: {
    container: {
      paddingVertical: 2.5,
      paddingHorizontal: 8,
      borderRadius: theme.radius.full,
    },
    fontSize: theme.fontSizes.tiny,
  },
  md: {
    container: {
      paddingVertical: 4.5,
      paddingHorizontal: 10.5,
      borderRadius: theme.radius.full,
    },
    fontSize: theme.fontSizes.caption,
  },
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  dot: {
    width: 5.5,
    height: 5.5,
    borderRadius: 3,
    marginRight: 5,
  },
  liveWrap: {
    marginRight: 3,
    marginLeft: -2,
  },
  icon: {
    marginRight: 4,
  },
  text: {
    fontFamily: theme.fontFamilies.sans.semiBold,
    letterSpacing: 0.35,
  },
});
