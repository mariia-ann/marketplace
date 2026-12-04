export interface Size {
  width: number;
  height: number;
}

export interface Rect extends Size {
  x: number;
  y: number;
}

export interface ImageCropRegion {
  originX: number;
  originY: number;
  width: number;
  height: number;
}

export interface CalculateCoverCropParams {
  imageWidth: number;
  imageHeight: number;
  containerWidth: number;
  containerHeight: number;
  cutout: Rect;
}

/**
 * Maps a cutout rectangle in container coordinates onto pixel coordinates
 * of an image displayed with `resizeMode="cover"` (centered aspect-fill).
 */
export function calculateCoverCropRegion({
  imageWidth,
  imageHeight,
  containerWidth,
  containerHeight,
  cutout,
}: CalculateCoverCropParams): ImageCropRegion | null {
  if (
    imageWidth <= 0 ||
    imageHeight <= 0 ||
    containerWidth <= 0 ||
    containerHeight <= 0 ||
    cutout.width <= 0 ||
    cutout.height <= 0
  ) {
    return null;
  }

  const scale = Math.max(
    containerWidth / imageWidth,
    containerHeight / imageHeight,
  );
  const scaledWidth = imageWidth * scale;
  const scaledHeight = imageHeight * scale;
  const offsetX = (containerWidth - scaledWidth) / 2;
  const offsetY = (containerHeight - scaledHeight) / 2;

  const rawLeft = (cutout.x - offsetX) / scale;
  const rawTop = (cutout.y - offsetY) / scale;
  const rawRight = rawLeft + cutout.width / scale;
  const rawBottom = rawTop + cutout.height / scale;

  if (
    rawRight <= 0 ||
    rawBottom <= 0 ||
    rawLeft >= imageWidth ||
    rawTop >= imageHeight
  ) {
    return null;
  }

  const originX = Math.max(0, Math.min(Math.round(rawLeft), imageWidth - 1));
  const originY = Math.max(0, Math.min(Math.round(rawTop), imageHeight - 1));
  const right = Math.max(
    originX + 1,
    Math.min(Math.round(rawRight), imageWidth),
  );
  const bottom = Math.max(
    originY + 1,
    Math.min(Math.round(rawBottom), imageHeight),
  );

  return {
    originX,
    originY,
    width: right - originX,
    height: bottom - originY,
  };
}
