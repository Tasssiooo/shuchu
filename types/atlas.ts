type ScaleConstants = "screen";
type RotationConstants = ""; //todo;
type TranslationConstants = "center"; //todo;

type Scale = ScaleConstants | number;
type Rotation = RotationConstants | number;
type Translation = TranslationConstants | number;

interface RenderableSprite extends ParsedFrameData {
  parentId?: string;
}

interface ParsedFrameData extends FrameData {
  id: string;
  transform: {
    scale: number;
    rotation: number;
    x: number;
    y: number;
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

interface TextData {
  position: { x: number; y: number };
  color: string;
  size: number;
  stroke: {
    color: string;
    width: number;
    miter: number;
  };
}

interface Text {
  [key: string]: TextData;
}

interface Frames {
  frames: Frame;
  text: Text;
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
