import { colors, ColorToken } from './colors';
import {
  fontFamilies,
  fontSizes,
  lineHeights,
  letterSpacing,
  typographyPresets,
} from './typography';
import { spacing, SpacingToken } from './spacing';
import { radius, RadiusToken } from './radius';
import { shadows } from './shadows';
import {
  MOTION_DURATION,
  MOTION_EASING,
  MOTION_SPRING,
  MOTION_STAGGER,
  USE_NATIVE_DRIVER,
} from './motion';
import { iconSizes, iconStrokeWidth } from '../constants/icons';

export const theme = {
  colors,
  fontFamilies,
  fontSizes,
  lineHeights,
  letterSpacing,
  typography: typographyPresets,
  spacing,
  radius,
  shadows,
  motion: {
    duration: MOTION_DURATION,
    easing: MOTION_EASING,
    spring: MOTION_SPRING,
    stagger: MOTION_STAGGER,
    useNativeDriver: USE_NATIVE_DRIVER,
  },
  icons: {
    sizes: iconSizes,
    strokeWidth: iconStrokeWidth,
  },
} as const;

export type Theme = typeof theme;

export {
  colors,
  fontFamilies,
  fontSizes,
  lineHeights,
  letterSpacing,
  typographyPresets,
  spacing,
  radius,
  shadows,
  iconSizes,
  iconStrokeWidth,
};

export type { ColorToken, SpacingToken, RadiusToken };

