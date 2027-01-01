import React, { useRef } from 'react';
import {
  View,
  Animated,
  StyleSheet,
  ViewStyle,
  StyleProp,
  ImageSourcePropType,
} from 'react-native';
import { theme } from '../../theme';
import { MOTION_EASING, USE_NATIVE_DRIVER } from '../../theme/motion';
import { AppText } from './AppText';
import { AvatarSize } from '../../types/theme';

export interface AppAvatarProps {
  source?: ImageSourcePropType | { uri: string };
  name?: string;
  size?: AvatarSize;
  bordered?: boolean;
  borderColor?: string;
  showLiveDot?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const AppAvatar: React.FC<AppAvatarProps> = ({
  source,
  name,
  size = 'md',
  bordered = true,
  borderColor,
  showLiveDot = false,
  style,
}) => {
  const sizeConfig = avatarSizes[size];
  const imgOpacity = useRef(new Animated.Value(0)).current;

  const getInitials = (text?: string): string => {
    if (!text) return 'NIU';
    const parts = text.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const resolvedBorderColor = borderColor || theme.colors.border;

  // Detect dark custom background tint in style so initials stay legible in crisp white
  const flatStyle = StyleSheet.flatten(style);
  const customBg = flatStyle?.backgroundColor;
  const hasDarkBg =
    typeof customBg === 'string' &&
    customBg !== theme.colors.surface &&
    customBg !== theme.colors.card &&
    customBg !== theme.colors.background &&
    customBg !== '#FFFFFF';

  const handleImageLoad = () => {
    Animated.timing(imgOpacity, {
      toValue: 1,
      duration: 240,
      easing: MOTION_EASING.architectural,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  };

  return (
    <View style={styles.outerWrap}>
      <View
        style={[
          styles.container,
          {
            width: sizeConfig.dimension,
            height: sizeConfig.dimension,
            borderRadius: sizeConfig.dimension / 2,
            borderWidth: bordered ? 1.25 : 0,
            borderColor: resolvedBorderColor,
            backgroundColor: theme.colors.surface,
          },
          style,
        ]}
      >
        {source ? (
          <Animated.Image
            source={source}
            onLoad={handleImageLoad}
            style={{
              width: '100%',
              height: '100%',
              borderRadius: sizeConfig.dimension / 2,
              opacity: imgOpacity,
            }}
            resizeMode="cover"
          />
        ) : (
          <AppText
            variant={sizeConfig.textVariant}
            color={hasDarkBg ? 'inverse' : 'maroon'}
            style={styles.initials}
          >
            {getInitials(name)}
          </AppText>
        )}
      </View>

      {showLiveDot && (
        <View
          style={[
            styles.liveDot,
            {
              width: Math.max(8, Math.round(sizeConfig.dimension * 0.22)),
              height: Math.max(8, Math.round(sizeConfig.dimension * 0.22)),
              borderRadius: Math.max(4, Math.round(sizeConfig.dimension * 0.11)),
            },
          ]}
        />
      )}
    </View>
  );
};

const avatarSizes: Record<
  AvatarSize,
  { dimension: number; textVariant: 'caption' | 'captionMedium' | 'bodySmallMedium' | 'h3' | 'h2' }
> = {
  xs: { dimension: 26, textVariant: 'caption' },
  sm: { dimension: 34, textVariant: 'captionMedium' },
  md: { dimension: 42, textVariant: 'bodySmallMedium' },
  lg: { dimension: 52, textVariant: 'h3' },
  xl: { dimension: 68, textVariant: 'h2' },
};

const styles = StyleSheet.create({
  outerWrap: {
    position: 'relative',
    alignSelf: 'flex-start',
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  initials: {
    fontFamily: theme.fontFamilies.sans.bold,
    letterSpacing: 0.4,
  },
  liveDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: theme.colors.success,
    borderWidth: 1.5,
    borderColor: theme.colors.card,
  },
});
