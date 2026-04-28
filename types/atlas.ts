type ScaleConstants = "screen";
type RotationConstants = ""; //todo;
type TranslationConstants = "center"; //todo;

type Scale = ScaleConstants | number;
type Rotation = RotationConstants | number;
type Translation = TranslationConstants | number;

interface RenderableSprite {
  id: string;
  rect: { x: number; y: number; w: number; h: number };
  transform: {
    scale: number;
    rotation: number;
    x: number;
    y: number;
  };
  gestures?: {
    hover: { x: number; y: number; w: number; h: number };
    pressed: { x: number; y: number; w: number; h: number };
  };
  parentId?: string;
}

interface ParsedFrameData {
  id: string;
  rect: { x: number; y: number; w: number; h: number };
  transform: {
    scale: number;
    rotation: number;
    x: number;
    y: number;
  };
  gestures?: {
    hover: { x: number; y: number; w: number; h: number };
    pressed: { x: number; y: number; w: number; h: number };
  };
  children?: { [key: string]: ParsedFrameData };
}

interface FrameData {
  rect: { x: number; y: number; w: number; h: number };
  transform: {
    scale: Scale;
    rotation: Rotation;
    x: Translation;
    y: Translation;
  };
  gestures?: {
    hover: { x: number; y: number; w: number; h: number };
    pressed: { x: number; y: number; w: number; h: number };
  };
  children?: Frame;
}

interface Frame {
  [key: string]: FrameData;
}

interface Frames {
  frames: Frame;
}

interface AtlasData {
  screens: {
    main: Frames;
    settings: Frames;
    getPremium: Frames;
  };
}

export type {
  AtlasData,
  FrameData,
  ParsedFrameData,
  RenderableSprite,
  Rotation,
  Scale,
  Translation,
};
