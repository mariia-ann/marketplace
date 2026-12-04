import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  LayoutChangeEvent,
  Modal,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  CameraCapturedPicture,
  CameraType,
  CameraView,
  FlashMode,
  useCameraPermissions,
} from 'expo-camera';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import {
  ArrowCounterClockwise,
  Camera,
  CameraRotate,
  Check,
  Lightning,
  LightningSlash,
  X,
} from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CustomButton from './CustomButton';
import PhotoSearchResultsSheet from './PhotoSearchResultsSheet';
import Colors from '@/constants/Colors';
import { calculateCoverCropRegion, Rect, Size } from '@/src/utils/cameraCrop';
import { dummyProducts } from '@/src/utils/dummy-products';

export interface CameraOverlayProps {
  visible?: boolean;
  onClose?: () => void;
  onCapture?: (photo: CameraCapturedPicture) => void;
}

export default function CameraOverlay({
  visible = false,
  onClose,
  onCapture,
}: CameraOverlayProps) {
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView>(null);
  const containerSizeRef = useRef<Size | null>(null);
  const middleRowOffsetRef = useRef<{ x: number; y: number } | null>(null);
  const cutoutLayoutRef = useRef<Rect | null>(null);

  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [flash, setFlash] = useState<FlashMode>('off');
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedPhoto, setCapturedPhoto] =
    useState<CameraCapturedPicture | null>(null);
  const [showResults, setShowResults] = useState(false);

  const handleContainerLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    containerSizeRef.current = { width, height };
  };

  const handleMiddleRowLayout = (event: LayoutChangeEvent) => {
    const { x, y } = event.nativeEvent.layout;
    middleRowOffsetRef.current = { x, y };
  };

  const handleCutoutLayout = (event: LayoutChangeEvent) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    cutoutLayoutRef.current = { x, y, width, height };
  };

  const getPhotoDimensions = (photo: CameraCapturedPicture): Promise<Size> => {
    if (photo.width > 0 && photo.height > 0) {
      return Promise.resolve({ width: photo.width, height: photo.height });
    }
    return new Promise((resolve, reject) => {
      Image.getSize(
        photo.uri,
        (width, height) => resolve({ width, height }),
        reject,
      );
    });
  };

  const cropPhotoToCutout = async (
    photo: CameraCapturedPicture,
  ): Promise<CameraCapturedPicture> => {
    const containerSize = containerSizeRef.current;
    const middleRowOffset = middleRowOffsetRef.current;
    const cutoutLayout = cutoutLayoutRef.current;

    if (!containerSize || !middleRowOffset || !cutoutLayout) {
      return photo;
    }

    const { width: imageWidth, height: imageHeight } =
      await getPhotoDimensions(photo);

    const cropRegion = calculateCoverCropRegion({
      imageWidth,
      imageHeight,
      containerWidth: containerSize.width,
      containerHeight: containerSize.height,
      cutout: {
        x: middleRowOffset.x + cutoutLayout.x,
        y: middleRowOffset.y + cutoutLayout.y,
        width: cutoutLayout.width,
        height: cutoutLayout.height,
      },
    });

    if (!cropRegion) {
      return photo;
    }

    const context = ImageManipulator.manipulate(photo.uri);
    try {
      context.crop(cropRegion);
      const renderedImage = await context.renderAsync();
      try {
        const result = await renderedImage.saveAsync({
          compress: 0.85,
          format: SaveFormat.JPEG,
        });

        return {
          ...photo,
          uri: result.uri,
          width: result.width,
          height: result.height,
        };
      } finally {
        renderedImage.release();
      }
    } finally {
      context.release();
    }
  };

  const toggleFacing = () => {
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  };

  const toggleFlash = () => {
    setFlash((current) => (current === 'off' ? 'on' : 'off'));
  };

  const handleCapture = async () => {
    if (!cameraRef.current || isCapturing) return;

    try {
      setIsCapturing(true);
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
        skipProcessing: false,
      });

      if (photo) {
        const croppedPhoto = await cropPhotoToCutout(photo);
        setCapturedPhoto(croppedPhoto);
      }
    } catch (error) {
      console.error('Failed to take picture:', error);
    } finally {
      setIsCapturing(false);
    }
  };

  const handleRetake = () => {
    setShowResults(false);
    setCapturedPhoto(null);
  };

  const handleConfirmPhoto = () => {
    if (capturedPhoto) {
      if (onCapture) {
        onCapture(capturedPhoto);
      }
      setShowResults(true);
    }
  };

  const handleClose = () => {
    setShowResults(false);
    setCapturedPhoto(null);
    if (onClose) {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType='fade'
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <View style={styles.container} onLayout={handleContainerLayout}>
        <StatusBar
          barStyle={showResults ? 'dark-content' : 'light-content'}
          translucent
          backgroundColor='transparent'
        />

        {/* Camera Feed */}
        {!capturedPhoto && permission?.granted ? (
          <CameraView
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            facing={facing}
            flash={flash}
          />
        ) : null}

        {/* Permission Request Screen */}
        {(!permission || !permission.granted) && (
          <View
            style={[
              styles.permissionContainer,
              {
                paddingTop: insets.top + 40,
                paddingBottom: insets.bottom + 40,
              },
            ]}
          >
            <TouchableOpacity
              onPress={handleClose}
              style={styles.permissionCloseButton}
              hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
            >
              <X size={24} color='#fff' />
            </TouchableOpacity>

            <View style={styles.permissionContent}>
              <View style={styles.permissionIconCircle}>
                <Camera size={48} color={Colors.softPurple} weight='fill' />
              </View>

              <Text style={styles.permissionTitle}>Доступ до камери</Text>
              <Text style={styles.permissionSubtitle}>
                Щоб знайти товар за фотографією, додатку потрібен дозвіл на
                використання камери.
              </Text>

              <CustomButton
                title='Надати дозвіл'
                onPress={requestPermission}
                customStyles={styles.grantButton}
              />
            </View>
          </View>
        )}

        {/* Overlay HUD (Active when permission is granted) */}
        {permission?.granted && (
          <View style={styles.overlayWrapper} pointerEvents='box-none'>
            {/* 1. Top Mask Window Bar */}
            <View
              style={[
                styles.mask,
                styles.topMask,
                { paddingTop: Math.max(insets.top, 20) + 10 },
              ]}
            >
              <View style={styles.headerRow}>
                <TouchableOpacity
                  onPress={handleClose}
                  style={styles.headerIconButton}
                  hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
                  accessibilityLabel='Close camera'
                >
                  <X size={24} color='#fff' />
                </TouchableOpacity>

                <Text style={styles.headerText}>
                  {capturedPhoto ? 'Перегляд фото' : 'Пошук товару за фото'}
                </Text>

                {!capturedPhoto ? (
                  <View style={styles.headerRightControls}>
                    <TouchableOpacity
                      onPress={toggleFlash}
                      style={styles.headerIconButton}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      accessibilityLabel='Toggle flash'
                    >
                      {flash === 'on' ? (
                        <Lightning size={22} color='#FFD700' weight='fill' />
                      ) : (
                        <LightningSlash size={22} color='#fff' />
                      )}
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={toggleFacing}
                      style={[styles.headerIconButton, { marginLeft: 8 }]}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      accessibilityLabel='Flip camera'
                    >
                      <CameraRotate size={22} color='#fff' />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.headerRightPlaceholder} />
                )}
              </View>
            </View>

            {/* Middle Row containing Left Mask, Clear Cutout, and Right Mask */}
            <View style={styles.middleRow} onLayout={handleMiddleRowLayout}>
              {/* 2. Left Mask */}
              <View style={styles.mask} />

              {/* 3. The Clear Target Window */}
              <View style={styles.cutoutWindow} onLayout={handleCutoutLayout}>
                {capturedPhoto && (
                  <Image
                    source={{ uri: capturedPhoto.uri }}
                    style={StyleSheet.absoluteFill}
                    resizeMode='cover'
                  />
                )}
                <View style={[styles.corner, styles.cornerTopLeft]} />
                <View style={[styles.corner, styles.cornerTopRight]} />
                <View style={[styles.corner, styles.cornerBottomLeft]} />
                <View style={[styles.corner, styles.cornerBottomRight]} />
              </View>

              {/* 4. Right Mask */}
              <View style={styles.mask} />
            </View>

            {/* 5. Bottom Mask Window Bar */}
            <View
              style={[
                styles.mask,
                styles.bottomMask,
                { paddingBottom: Math.max(insets.bottom, 20) + 20 },
              ]}
            >
              {capturedPhoto ? (
                <View style={styles.previewActionsContainer}>
                  <TouchableOpacity
                    style={styles.retakeButton}
                    onPress={handleRetake}
                    activeOpacity={0.7}
                  >
                    <ArrowCounterClockwise size={22} color='#fff' />
                    <Text style={styles.retakeButtonText}>Перезняти</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.confirmButton}
                    onPress={handleConfirmPhoto}
                    activeOpacity={0.8}
                  >
                    <Check size={22} color='#fff' weight='bold' />
                    <Text style={styles.confirmButtonText}>Шукати товар</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  <Text style={styles.instructionText}>
                    Наведіть камеру на товар і натисніть кнопку
                  </Text>

                  {/* Shutter Button container */}
                  <TouchableOpacity
                    style={styles.shutterButtonOuter}
                    activeOpacity={0.7}
                    onPress={handleCapture}
                    disabled={isCapturing}
                    accessibilityLabel='Take photo'
                  >
                    {isCapturing ? (
                      <ActivityIndicator size='small' color='#8E6CEF' />
                    ) : (
                      <View style={styles.shutterButtonInner} />
                    )}
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        )}

        <PhotoSearchResultsSheet
          visible={showResults}
          photoUri={capturedPhoto?.uri}
          products={dummyProducts}
          onClose={handleClose}
          onRetake={handleRetake}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  overlayWrapper: {
    ...StyleSheet.absoluteFill,
  },
  mask: {
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    flex: 1,
  },
  topMask: {
    height: 160,
    justifyContent: 'flex-start',
    alignItems: 'center',

    flex: 0,
    paddingHorizontal: 16,
  },
  headerRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerIconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  headerRightControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerRightPlaceholder: {
    width: 40,
    height: 40,
  },
  headerText: {
    color: '#fff',
    fontSize: 18,
    fontFamily: 'ManropeSemiBold',
    fontWeight: '600',
    textAlign: 'center',
  },
  middleRow: {
    flexDirection: 'row',
    height: 310,
  },
  cutoutWindow: {
    width: 310,
    // borderRadius: 32,
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    position: 'relative',
    overflow: 'hidden',
  },
  corner: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: '#8E6CEF',
  },
  cornerTopLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 28,
  },
  cornerTopRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 28,
  },
  cornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 28,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 0,
    borderRightWidth: 4,
    borderBottomRightRadius: 28,
  },
  bottomMask: {
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  instructionText: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 14,
    textAlign: 'center',
    fontFamily: 'Manrope',
    marginVertical: 12,
  },
  shutterButtonOuter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: '#8E6CEF',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  shutterButtonInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#fff',
  },
  previewActionsContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  retakeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    flex: 1,
    marginRight: 10,
  },
  retakeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'ManropeSemiBold',
    fontWeight: '600',
    marginLeft: 8,
  },
  confirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#8E6CEF',
    flex: 1.2,
    marginLeft: 10,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'ManropeSemiBold',
    fontWeight: '600',
    marginLeft: 8,
  },
  permissionContainer: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#170F2B',
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  permissionCloseButton: {
    alignSelf: 'flex-end',
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  permissionContent: {
    alignItems: 'center',
    paddingBottom: 60,
  },
  permissionIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(142, 108, 239, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  permissionTitle: {
    color: '#fff',
    fontSize: 22,
    fontFamily: 'ManropeBold',
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  permissionSubtitle: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 15,
    fontFamily: 'Manrope',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
    paddingHorizontal: 12,
  },
  grantButton: {
    width: '100%',
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
