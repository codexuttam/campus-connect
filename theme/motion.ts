import { Easing, Platform } from 'react-native';

/**
 * NIU Connect Precision Motion Tokens
 *
 * Calibrated for Swiss-academic restraint: brisk, tactile, zero cartoon bounce,
 * cross-platform safe across iOS, Android, and Web.
 */

export const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export const MOTION_DURATION = {
  instant: 110,
  micro: 170,
  transition: 260,
  reveal: 380,
  emphasis: 520,
  chart: 720,
  counter: 820,
  ambientOrbit: 26000,
  sheenSweep: 3400,
  pulse: 2200,
  shimmer: 1350,
} as const;

export const MOTION_STAGGER = {
  tight: 40,
  standard: 55,
  relaxed: 80,
  maxDelay: 380,
} as const;

export const MOTION_EASING = {
  /** Architectural deceleration curve — crisp entry, poised settle */
  architectural: Easing.bezier(0.22, 1, 0.36, 1),
  /** Tactile micro-interaction curve for chips, toggles, and focus states */
  tactile: Easing.bezier(0.25, 0.1, 0.25, 1),
  /** Smooth symmetric curve for ambient loops and specular sweeps */
  ambient: Easing.inOut(Easing.ease),
  /** Linear curve for continuous orbital rotation */
  linear: Easing.linear,
} as const;

export const MOTION_SPRING = {
  /** Press release for buttons, pills, and cards */
  tactile: {
    tension: 290,
    friction: 22,
    useNativeDriver: USE_NATIVE_DRIVER,
  },
  /** Subtle joyful pop for likes, bookmarks, and active tab icons */
  pop: {
    tension: 340,
    friction: 15,
    useNativeDriver: USE_NATIVE_DRIVER,
  },
  /** Modal / dialog entrance */
  sheet: {
    tension: 210,
    friction: 24,
    useNativeDriver: USE_NATIVE_DRIVER,
  },
} as const;
