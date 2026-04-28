import type { AtlasData, RenderableSprite } from "@/types/atlas";

import { router } from "expo-router";

import { FrameDataParser } from "@/lib/frame-data-parser";

import {
  Atlas,
  Canvas,
  FilterMode,
  MipmapMode,
  Paint,
  Text,
  useImage,
  useRectBuffer,
  useRSXformBuffer,
} from "@shopify/react-native-skia";
import {
  Gesture,
  GestureDetector,
  GestureStateChangeEvent,
  LongPressGestureHandlerEventPayload,
  TouchData,
} from "react-native-gesture-handler";
import { useDerivedValue, useSharedValue } from "react-native-reanimated";

import { createFont, flattenSprites, isDescendantOf } from "@/lib/helpers";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useMemo, useState } from "react";
import { scheduleOnRN } from "react-native-worklets";

export default function Index() {
  const pomodoroFont = createFont(96);
  const logo = createFont(20);

  const atlasImage = useImage(require("@/assets/ui/ui-atlas.png"));
  const atlasData: AtlasData = require("@/assets/ui/ui-atlas.json");

  const [pomodoro, setPomodoro] = useState(25 * 60 * 1000);
  const [countdown, setCountdown] = useState<number | null>(null);

  const startCountdown = useCallback(() => {
    if (!countdown) {
      setCountdown(
        setInterval(() => setPomodoro((prev) => prev - 120000), 1000),
      );
    }
  }, [countdown]);

  useEffect(() => {
    if (pomodoro <= 0 && countdown) {
      clearInterval(countdown);
    }
  }, [pomodoro, countdown]);

  const frameDataParser = new FrameDataParser();

  const parsedElements = useMemo(
    () =>
      Object.entries(atlasData.screens.main.frames).map(
        ([spriteName, frameData]) =>
          frameDataParser.parse({ id: spriteName, ...frameData }),
      ),
    [atlasData],
  );

  const flatSprites = useMemo(
    () => flattenSprites(parsedElements),
    [parsedElements],
  );

  const elements = useSharedValue<RenderableSprite[]>(flatSprites);

  const derivedElements = useDerivedValue(() => elements.value);

  const tappedElement = useSharedValue<string | null>(null);
  const longPressedElement = useSharedValue<string | null>(null);

  const oldRectContext = useSharedValue({ x: 0, y: 0, w: 0, h: 0 });

  const bufferSize = 10;

  const sprites = useRectBuffer(bufferSize, (r, i) => {
    "worklet";
    // Do not forget to explain the error on UI!!!
    const el = derivedElements.value[i];
    if (!el) return;
    r.setXYWH(el.rect.x, el.rect.y, el.rect.w, el.rect.h);
  });
  const transforms = useRSXformBuffer(bufferSize, (t, i) => {
    "worklet";
    // Do not forget to explain the error on UI!!!
    const el = derivedElements.value[i];
    if (!el) return;

    const parent = derivedElements.value.find((el) => el.id === el.parentId);

    t.set(
      el.transform.scale,
      el.transform.rotation,
      el.transform.x + (parent?.transform.x || 0),
      el.transform.y + (parent?.transform.y || 0),
    );
  });

  const HitElements = (
    gesture:
      | GestureStateChangeEvent<LongPressGestureHandlerEventPayload>
      | TouchData,
  ) => {
    "worklet";

    const hits: number[] = [];

    derivedElements.value.forEach((el, index) => {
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

  const vibrate = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

  const longPress = Gesture.LongPress().onStart((e) => {
    "worklet";

    const isHit = HitElements(e);

    if (isHit.length > 0) {
      const first = isHit[0];

      scheduleOnRN(vibrate);

      const el = derivedElements.value[first];
      longPressedElement.value = el.id;
    }
  });

  const drag = Gesture.Pan()
    .onChange((e) => {
      "worklet";

      if (longPressedElement.value === null) return;

      const draggedId = longPressedElement.value;

      elements.value = elements.value.map((el) => {
        // Move the dragged element AND all its descendants
        const shouldMove =
          el.id === draggedId ||
          isDescendantOf(el, draggedId, derivedElements.value);

        if (shouldMove) {
          return {
            ...el,
            transform: {
              ...el.transform,
              x: el.transform.x + e.changeX,
              y: el.transform.y + e.changeY,
            },
          };
        }
        return el;
      });
    })
    .onFinalize((e) => {
      "worklet";

      if (tappedElement.value === null) return;

      const index = elements.value.findIndex(
        (el) => el.id === tappedElement.value,
      );

      if (index !== -1) {
        // Buttons pressed state cleanup;
        elements.value = elements.value.map((el, i) => {
          return i === index
            ? {
                ...el,
                rect: {
                  ...oldRectContext.value,
                },
              }
            : el;
        });
      }

      longPressedElement.value = null;
    });

  const tap = Gesture.Tap()
    .onTouchesDown((e) => {
      "worklet";

      const touch = e.allTouches[0];

      if (!touch) return;

      const isHit = HitElements(touch);

      if (isHit.length === 0) return;

      const last = isHit[isHit.length - 1];

      const el = derivedElements.value[last];

      switch (el.id) {
        case "white-btn":
          scheduleOnRN(startCountdown);
          break;
        case "settings-btn":
          scheduleOnRN(router.navigate, "/settings");
          break;
        case "get-premium-btn":
          scheduleOnRN(router.navigate, "/get-premium");
          break;
        default:
          break;
      }

      if (!el.gestures) return;

      tappedElement.value = el.id;
      oldRectContext.value = {
        x: el.rect.x,
        y: el.rect.y,
        w: el.rect.w,
        h: el.rect.h,
      };

      const index = elements.value.findIndex(
        (el) => el.id === tappedElement.value,
      );

      const gestures = el.gestures;

      if (index !== -1 && gestures) {
        elements.value = elements.value.map((el, i) => {
          return i === index
            ? {
                ...el,
                rect: {
                  ...gestures.pressed,
                },
              }
            : el;
        });
      }
    })
    .onTouchesUp(() => {
      "worklet";

      if (tappedElement.value === null) return;

      const index = elements.value.findIndex(
        (el) => el.id === tappedElement.value,
      );

      if (index !== -1) {
        elements.value = elements.value.map((el, i) => {
          return i === index
            ? {
                ...el,
                rect: {
                  ...oldRectContext.value,
                },
              }
            : el;
        });
      }

      tappedElement.value = null;
    });

  const gesture = Gesture.Simultaneous(tap, longPress, drag);

  const pomodoroText = useMemo(() => {
    const totalSeconds = Math.floor(pomodoro / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }, [pomodoro]);

  return (
    <GestureDetector gesture={gesture}>
      <Canvas
        style={{
          flex: 1,
          backgroundColor: "#D9DAB0",
        }}
      >
        <Atlas
          image={atlasImage}
          sprites={sprites}
          transforms={transforms}
          sampling={{
            filter: FilterMode.Nearest,
            mipmap: MipmapMode.None,
          }}
        />
        <Text text="Shūchū" x={40} y={67} font={logo} color="#F9FAEB">
          <Paint
            style="stroke"
            color="#564904"
            strokeWidth={5}
            strokeJoin="miter"
            strokeMiter={10}
          />
        </Text>
        <Text
          text={pomodoroText}
          x={90}
          y={250}
          font={pomodoroFont}
          color="#F9FAEB"
        >
          <Paint
            style="stroke"
            color="#564904"
            strokeWidth={10}
            strokeJoin="miter"
            strokeMiter={10}
          />
        </Text>
      </Canvas>
    </GestureDetector>
  );
}
