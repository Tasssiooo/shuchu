import type { ParsedFrameData, RenderableSprite } from "@/types/atlas";
import type {
  GestureStateChangeEvent,
  LongPressGestureHandlerEventPayload,
  TouchData,
} from "react-native-gesture-handler";

import { Tiny5_400Regular } from "@expo-google-fonts/tiny5/400Regular";
import { Skia, useTypeface } from "@shopify/react-native-skia";

const flattenSprites = (elements: ParsedFrameData[]) => {
  const result: RenderableSprite[] = [];

  const process = (
    frameData: ParsedFrameData,
    parentX = 0,
    parentY = 0,
    parentId?: string,
  ) => {
    const tx = parentX + frameData.transform.x;
    const ty = parentY + frameData.transform.y;

    result.push({
      id: frameData.id,
      rect: {
        ...frameData.rect,
      },
      transform: {
        scale: frameData.transform.scale,
        rotation: frameData.transform.rotation,
        x: tx,
        y: ty,
      },
      gestures: frameData.gestures ? { ...frameData.gestures } : undefined,
      parentId,
    });

    // Recursively process children
    if (frameData.children) {
      Object.values(frameData.children).forEach((child) => {
        process(child, tx, ty, frameData.id); // Pass parent's final position as offset
      });
    }
  };

  elements.forEach((el) => process(el));
  return result;
};

const isDescendantOf = (
  element: RenderableSprite,
  ancestorId: string,
  allElements: RenderableSprite[],
): boolean => {
  "worklet";
  let currentParentId = element.parentId;

  while (currentParentId) {
    if (currentParentId === ancestorId) return true;
    const parent = allElements.find((el) => el.id === currentParentId);
    currentParentId = parent?.parentId;
  }
  return false;
};

const createFont = (size: number) => {
  const typeface = useTypeface(Tiny5_400Regular);

  if (!typeface) return null;
  return Skia.Font(typeface, size);
};

const hitElements = (
  gesture:
    | GestureStateChangeEvent<LongPressGestureHandlerEventPayload>
    | TouchData,
  elements: RenderableSprite[],
) => {
  "worklet";

  const hits: number[] = [];

  elements.forEach((el, index) => {
    const { w, h } = el.rect;
    const { x: tx, y: ty, scale } = el.transform;

    const width = w * scale;
    const height = h * scale;

    if (
      gesture.x >= tx &&
      gesture.x <= tx + width &&
      gesture.y >= ty &&
      gesture.y <= ty + height
    ) {
      hits.push(index);
    }
  });

  return hits;
};

export { createFont, flattenSprites, hitElements, isDescendantOf };
