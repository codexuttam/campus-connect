import React, { useState, useRef } from 'react';
import {
  View,
  Animated,
  ScrollView,
  Image,
  StyleSheet,
  Pressable,
  useWindowDimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { AppText } from '../../../components/ui/AppText';
import { ScalePressable } from '../../../components/motion';
import { MarketplaceImage } from '../types';
import { theme } from '../../../theme';

export interface ProductImageGalleryProps {
  images: MarketplaceImage[];
  height?: number;
}

export const ProductImageGallery: React.FC<ProductImageGalleryProps> = ({
  images,
  height,
}) => {
  const { width: screenWidth } = useWindowDimensions();
  const galleryHeight = height || Math.min(screenWidth * 0.92, 420);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const displayImages =
    images.length > 0
      ? images
      : [
          {
            id: 'placeholder',
            listingId: '',
            imageUrl:
              'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
            sortOrder: 0,
          },
        ];

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = event.nativeEvent.contentOffset.x;
    scrollX.setValue(x);
    const index = Math.round(x / Math.max(screenWidth, 1));
    if (index !== activeIndex && index >= 0 && index < displayImages.length) {
      setActiveIndex(index);
    }
  };

  const scrollToIndex = (index: number) => {
    setActiveIndex(index);
    scrollRef.current?.scrollTo({ x: index * screenWidth, animated: true });
  };

  return (
    <View style={styles.wrapper}>
      <View style={[styles.container, { height: galleryHeight }]}>
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          style={styles.scroll}
        >
          {displayImages.map((img) => (
            <View
              key={img.id}
              style={[
                styles.imageWrapper,
                { width: screenWidth, height: galleryHeight },
              ]}
            >
              <Image
                source={{ uri: img.imageUrl }}
                style={styles.image}
                resizeMode="cover"
              />
            </View>
          ))}
        </ScrollView>

        {displayImages.length > 1 && (
          <>
            <View style={styles.counterPill}>
              <AppText variant="caption" style={styles.counterText}>
                {activeIndex + 1} / {displayImages.length}
              </AppText>
            </View>

            <View style={styles.pagination}>
              {displayImages.map((_, index) => {
                const inputRange = [
                  (index - 1) * Math.max(screenWidth, 1),
                  index * Math.max(screenWidth, 1),
                  (index + 1) * Math.max(screenWidth, 1),
                ];
                const dotWidth = scrollX.interpolate({
                  inputRange,
                  outputRange: [6, 18, 6],
                  extrapolate: 'clamp',
                });
                const dotOpacity = scrollX.interpolate({
                  inputRange,
                  outputRange: [0.45, 1, 0.45],
                  extrapolate: 'clamp',
                });
                return (
                  <Pressable
                    key={index}
                    onPress={() => scrollToIndex(index)}
                    hitSlop={6}
                  >
                    <Animated.View
                      style={[
                        styles.dot,
                        {
                          width: dotWidth,
                          opacity: dotOpacity,
                        },
                      ]}
                    />
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
      </View>

      {displayImages.length > 1 && (
        <View style={styles.thumbnailStrip}>
          {displayImages.map((img, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <ScalePressable
                key={img.id}
                onPress={() => scrollToIndex(idx)}
                pressedScale={0.93}
                contentStyle={[
                  styles.thumbItem,
                  isSelected && styles.thumbItemSelected,
                ]}
              >
                <Image
                  source={{ uri: img.imageUrl }}
                  style={styles.thumbImage}
                  resizeMode="cover"
                />
              </ScalePressable>
            );
          })}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    backgroundColor: theme.colors.background,
  },
  container: {
    width: '100%',
    backgroundColor: theme.colors.surface,
    position: 'relative',
  },
  scroll: {
    flex: 1,
  },
  imageWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  counterPill: {
    position: 'absolute',
    bottom: 12,
    right: 16,
    backgroundColor: 'rgba(32, 32, 39, 0.78)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
  },
  counterText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  pagination: {
    position: 'absolute',
    bottom: 14,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  thumbnailStrip: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: 10,
    paddingBottom: 2,
    gap: 8,
  },
  thumbItem: {
    width: 50,
    height: 50,
    borderRadius: theme.radius.sm,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    opacity: 0.65,
  },
  thumbItemSelected: {
    borderColor: theme.colors.maroon,
    opacity: 1,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
});
