import React, { useEffect, useState, useRef } from 'react';
import {
  Modal,
  View,
  Animated,
  StyleSheet,
  Pressable,
  Dimensions,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { AppText } from '../../../components/ui/AppText';
import { AppAvatar } from '../../../components/ui/AppAvatar';
import { AppBadge } from '../../../components/ui/AppBadge';
import { IconButton } from '../../../components/ui/IconButton';
import {
  NiuCrestMark,
  ArchitecturalGridBackdrop,
  PageTransitionView,
} from '../../../components/motion';
import { Story } from '../types';
import { theme } from '../../../theme';
import { MOTION_EASING } from '../../../theme/motion';

export interface StoryViewerProps {
  visible: boolean;
  stories: Story[];
  initialIndex?: number;
  onClose: () => void;
  onRecordView?: (storyId: string) => void;
}

const { width } = Dimensions.get('window');
const STORY_DURATION_MS = 6500;

export const StoryViewer: React.FC<StoryViewerProps> = ({
  visible,
  stories,
  initialIndex = 0,
  onClose,
  onRecordView,
}) => {
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex, visible]);

  const currentStory = stories[currentIndex];

  useEffect(() => {
    if (!visible || !currentStory) return;
    onRecordView?.(currentStory.id);

    progress.setValue(0);
    const anim = Animated.timing(progress, {
      toValue: 100,
      duration: STORY_DURATION_MS,
      easing: MOTION_EASING.linear,
      useNativeDriver: false,
    });
    anim.start(({ finished }) => {
      if (!finished) return;
      if (currentIndex < stories.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        onClose();
      }
    });
    return () => anim.stop();
  }, [visible, currentIndex, currentStory, stories.length, onClose, onRecordView, progress]);

  if (!visible || !currentStory) return null;

  const handleNext = () => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const activeBarWidth = progress.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.container,
          {
            paddingTop: Platform.OS === 'ios' ? Math.max(insets.top, 20) : 20,
            paddingBottom: Math.max(insets.bottom, 20),
          },
        ]}
      >
        {/* Top Live-Sweeping Progress Bars */}
        <View style={styles.progressRow}>
          {stories.map((s, idx) => (
            <View key={s.id} style={styles.progressBarBg}>
              {idx < currentIndex ? (
                <View style={[styles.progressBarFill, { width: '100%' }]} />
              ) : idx === currentIndex ? (
                <Animated.View
                  style={[styles.progressBarFill, { width: activeBarWidth }]}
                />
              ) : null}
            </View>
          ))}
        </View>

        {/* Top Author Bar */}
        <View style={styles.header}>
          <View style={styles.authorRow}>
            <AppAvatar
              name={currentStory.author.fullName}
              size="sm"
              style={{ backgroundColor: currentStory.bgColor || theme.colors.maroon }}
            />
            <View>
              <View style={styles.nameBadgeRow}>
                <AppText variant="bodySmallMedium" style={styles.authorName}>
                  {currentStory.author.fullName}
                </AppText>
                <AppBadge
                  label={currentStory.type.toUpperCase()}
                  variant={currentStory.type === 'student' ? 'olive' : 'maroon'}
                  size="sm"
                />
              </View>
              <AppText variant="caption" style={styles.timestamp}>
                {currentStory.createdAt} · {currentStory.author.collegeName}
              </AppText>
            </View>
          </View>

          <IconButton
            icon={<X size={20} color={theme.colors.textInverse} />}
            variant="ghost"
            size="sm"
            onPress={onClose}
            accessibilityLabel="Close story"
          />
        </View>

        {/* Story Central Editorial Card */}
        <PageTransitionView
          transitionKey={currentStory.id}
          direction="left"
          style={styles.storyCardOuter}
        >
          <View style={styles.storyCard}>
            <ArchitecturalGridBackdrop opacity={0.055} />
            <View style={styles.emblemContainer}>
              <NiuCrestMark size={28} />
            </View>

            {currentStory.title ? (
              <AppText variant="h2" serif color="primary" align="center" style={styles.storyTitle}>
                {currentStory.title}
              </AppText>
            ) : null}

            <AppText variant="bodyLarge" color="primary" align="center" style={styles.storyContent}>
              {currentStory.textSnippet}
            </AppText>
          </View>
        </PageTransitionView>

        {/* Left & Right Tap Navigation Zones */}
        <Pressable
          style={styles.leftTapArea}
          onPress={handlePrev}
          accessibilityLabel="Previous story"
        />
        <Pressable
          style={styles.rightTapArea}
          onPress={handleNext}
          accessibilityLabel="Next story"
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(24, 24, 30, 0.94)',
    paddingHorizontal: theme.spacing.screenPadding,
    justifyContent: 'space-between',
  },
  progressRow: {
    flexDirection: 'row',
    gap: 5,
    width: '100%',
    height: 3,
    marginBottom: theme.spacing.sm,
  },
  progressBarBg: {
    flex: 1,
    height: 3,
    borderRadius: theme.radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  authorName: {
    color: theme.colors.textInverse,
  },
  timestamp: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 11,
  },
  storyCardOuter: {
    zIndex: 5,
    marginVertical: 'auto',
  },
  storyCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 280,
    overflow: 'hidden',
    position: 'relative',
  },
  emblemContainer: {
    marginBottom: theme.spacing.md,
  },
  storyTitle: {
    marginBottom: theme.spacing.md,
    lineHeight: 28,
  },
  storyContent: {
    lineHeight: 24,
    maxWidth: 320,
  },
  leftTapArea: {
    position: 'absolute',
    top: 100,
    bottom: 80,
    left: 0,
    width: width * 0.35,
    zIndex: 8,
  },
  rightTapArea: {
    position: 'absolute',
    top: 100,
    bottom: 80,
    right: 0,
    width: width * 0.65,
    zIndex: 8,
  },
});
