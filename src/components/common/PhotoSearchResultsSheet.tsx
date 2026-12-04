import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Image,
  Modal,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '@/constants/Colors';
import BackButton from '@/src/components/common/buttons/BackButton';
import SvgIcons from '@/src/components/common/SvgIcons/SvgIcons';
import { CUSTOM_ICON_REF } from '@/src/components/common/SvgIcons/IconRef';
import ItemCard from '@/src/components/ui/home_page/ItemCard';
import { Product } from '@/src/types/Product';
import { dummyProducts } from '@/src/utils/dummy-products';

export interface PhotoSearchResultsSheetProps {
  visible: boolean;
  photoUri?: string | null;
  products?: Product[];
  onClose: () => void;
  onRetake?: () => void;
  useModal?: boolean;
}

const SHEET_PEEK_RATIO = 0.24;
const CARD_GAP = 12;
const HORIZONTAL_PADDING = 16;

export default function PhotoSearchResultsSheet({
  visible,
  photoUri,
  products = dummyProducts,
  onClose,
  onRetake,
  useModal = false,
}: PhotoSearchResultsSheetProps) {
  const insets = useSafeAreaInsets();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();

  const headerHeight = Math.max(insets.top, 20) + 60;
  const sheetHeight = Math.max(windowHeight - headerHeight, 320);
  const collapsedTranslateY = Math.round(sheetHeight * SHEET_PEEK_RATIO);

  const translateY = useRef(new Animated.Value(sheetHeight)).current;
  const currentTranslateYRef = useRef(collapsedTranslateY);
  const dragStartYRef = useRef(collapsedTranslateY);
  const scrollOffsetRef = useRef(0);
  const touchStartedInHandleRef = useRef(false);
  const isDismissingRef = useRef(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const [favoriteIds, setFavoriteIds] = useState<Record<number, boolean>>(() =>
    products.reduce<Record<number, boolean>>((acc, product) => {
      if (product.isFavorite) {
        acc[product.id] = true;
      }
      return acc;
    }, {}),
  );

  useEffect(() => {
    setFavoriteIds(
      products.reduce<Record<number, boolean>>((acc, product) => {
        if (product.isFavorite) {
          acc[product.id] = true;
        }
        return acc;
      }, {}),
    );
  }, [products]);

  const animateSheetTo = (toValue: number, onComplete?: () => void) => {
    currentTranslateYRef.current = toValue;
    setIsExpanded(toValue === 0);
    Animated.spring(translateY, {
      toValue,
      damping: 22,
      stiffness: 200,
      mass: 0.8,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished && onComplete) {
        onComplete();
      }
    });
  };

  const dismissSheet = () => {
    if (isDismissingRef.current) return;
    isDismissingRef.current = true;
    currentTranslateYRef.current = sheetHeight;
    Animated.timing(translateY, {
      toValue: sheetHeight,
      duration: 220,
      useNativeDriver: true,
    }).start(() => {
      isDismissingRef.current = false;
      (onRetake || onClose)();
    });
  };

  useEffect(() => {
    isDismissingRef.current = false;
    scrollOffsetRef.current = 0;

    if (!visible) {
      translateY.setValue(sheetHeight);
      currentTranslateYRef.current = collapsedTranslateY;
      return;
    }

    translateY.setValue(sheetHeight);
    animateSheetTo(collapsedTranslateY);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, collapsedTranslateY, sheetHeight]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponderCapture: (_, gestureState) => {
          const isVertical =
            Math.abs(gestureState.dy) > Math.abs(gestureState.dx);
          if (!isVertical) return false;

          if (touchStartedInHandleRef.current) {
            return Math.abs(gestureState.dy) > 5;
          }

          return scrollOffsetRef.current <= 0 && gestureState.dy > 8;
        },
        onPanResponderGrant: () => {
          dragStartYRef.current = currentTranslateYRef.current;
          translateY.stopAnimation((value) => {
            if (typeof value === 'number' && !Number.isNaN(value)) {
              dragStartYRef.current = value;
              currentTranslateYRef.current = value;
            }
          });
        },
        onPanResponderMove: (_, gestureState) => {
          const nextValue = Math.max(
            0,
            Math.min(sheetHeight, dragStartYRef.current + gestureState.dy),
          );
          translateY.setValue(nextValue);
          currentTranslateYRef.current = nextValue;
        },
        onPanResponderRelease: (_, gestureState) => {
          const startedExpanded =
            dragStartYRef.current < collapsedTranslateY * 0.5;
          touchStartedInHandleRef.current = false;
          const currentY = currentTranslateYRef.current;
          const dismissThreshold = collapsedTranslateY + 55;
          const isDownwardFlick =
            gestureState.dy > 20 &&
            gestureState.vy > (startedExpanded ? 1.0 : 0.45);

          if (currentY > dismissThreshold || isDownwardFlick) {
            dismissSheet();
            return;
          }

          if (gestureState.vy < -0.5 || currentY < collapsedTranslateY * 0.5) {
            animateSheetTo(0);
            return;
          }

          animateSheetTo(collapsedTranslateY);
        },
        onPanResponderTerminate: () => {
          touchStartedInHandleRef.current = false;
          animateSheetTo(
            currentTranslateYRef.current < collapsedTranslateY * 0.5
              ? 0
              : collapsedTranslateY,
          );
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [collapsedTranslateY, onClose, onRetake, sheetHeight],
  );

  const handleToggleWishlist = (productId: number) => {
    setFavoriteIds((prev) => ({
      ...prev,
      [productId]: !prev[productId],
    }));
  };

  const cardWidth = Math.floor(
    (windowWidth - HORIZONTAL_PADDING * 2 - CARD_GAP) / 2,
  );

  if (!visible) {
    return null;
  }

  const content = (
    <View style={styles.root}>
      {/* Top Header */}
      <View
        style={[
          styles.header,
          { paddingTop: Math.max(insets.top, 20) + 6, height: headerHeight },
        ]}
      >
        <BackButton onClick={onClose} />
        <Text style={styles.headerTitle} numberOfLines={1}>
          Пошук товара за фото
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Captured Photo Backdrop + Sliding Bottom Sheet */}
      <View style={styles.body}>
        {photoUri ? (
          <Image
            source={{ uri: photoUri }}
            style={styles.backdropImage}
            resizeMode='cover'
          />
        ) : null}
        <View style={styles.backdropScrim} />

        <Animated.View
          testID='photo-search-results-sheet'
          {...panResponder.panHandlers}
          onTouchEnd={() => {
            touchStartedInHandleRef.current = false;
          }}
          style={[
            styles.sheetContainer,
            {
              height: sheetHeight,
              transform: [{ translateY }],
            },
          ]}
        >
          {/* Draggable Sheet Handle & Header */}
          <View
            onTouchStart={() => {
              touchStartedInHandleRef.current = true;
            }}
          >
            <View style={styles.dragHandleContainer}>
              <View style={styles.dragHandle} />
            </View>

            <View style={styles.sheetHeaderRow}>
              <Text style={styles.sheetTitle}>Підібрані товари</Text>
              <TouchableOpacity
                onPress={dismissSheet}
                style={styles.scanAgainButton}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityLabel='Search again by photo'
              >
                <SvgIcons
                  name={CUSTOM_ICON_REF.SearchSquareIcon}
                  baseStyle={styles.scanAgainIcon}
                />
              </TouchableOpacity>
            </View>
          </View>

          <FlatList
            data={products}
            keyExtractor={(item) => String(item.id)}
            numColumns={2}
            bounces={false}
            overScrollMode='never'
            scrollEventThrottle={16}
            onScroll={(event) => {
              scrollOffsetRef.current = event.nativeEvent.contentOffset.y;
            }}
            showsVerticalScrollIndicator={false}
            columnWrapperStyle={styles.gridRow}
            contentContainerStyle={[
              styles.gridContent,
              {
                paddingBottom:
                  Math.max(insets.bottom, 20) +
                  24 +
                  (isExpanded ? 0 : collapsedTranslateY),
              },
            ]}
            renderItem={({ item }) => (
              <ItemCard
                itemName={item.title}
                addedTowishlist={Boolean(favoriteIds[item.id])}
                rating={item.rating}
                handleSetWishlist={() => handleToggleWishlist(item.id)}
                imageSrc={item.image}
                discountedPrice={item.price}
                mrpPrice={item.oldPrice ?? undefined}
                cardWidth={cardWidth}
              />
            )}
          />
        </Animated.View>
      </View>
    </View>
  );

  if (useModal) {
    return (
      <Modal
        visible={visible}
        transparent
        animationType='none'
        onRequestClose={onClose}
        statusBarTranslucent
      >
        {content}
      </Modal>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.white,
    zIndex: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E6E4EE',
    zIndex: 2,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontFamily: 'ManropeSemiBold',
    fontWeight: '600',
    color: Colors.blackMain,
    marginHorizontal: 8,
  },
  headerSpacer: {
    width: 40,
    height: 40,
  },
  body: {
    flex: 1,
    backgroundColor: '#1A1822',
    overflow: 'hidden',
  },
  backdropImage: {
    ...StyleSheet.absoluteFill,
  },
  backdropScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(20, 18, 28, 0.32)',
  },
  sheetContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 12,
  },
  dragHandleContainer: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 8,
  },
  dragHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#66636F',
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 6,
    paddingBottom: 14,
  },
  sheetTitle: {
    fontSize: 18,
    fontFamily: 'ManropeBold',
    fontWeight: '700',
    color: Colors.blackMain,
  },
  scanAgainButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanAgainIcon: {
    width: 24,
    height: 24,
  },
  gridContent: {
    paddingTop: 4,
  },
  gridRow: {
    justifyContent: 'space-between',
    paddingHorizontal: HORIZONTAL_PADDING,
  },
});
