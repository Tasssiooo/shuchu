type ScaleConstants = "screen";
type TransformConstants = "center";

type Scale = ScaleConstants | number;
type Transform = TransformConstants | number;

interface FrameData {
  frame: { x: number; y: number; w: number; h: number };
  transform: {
    scale: Scale;
    rotation: number;
    x: Transform;
    y: Transform;
  };
}

interface AtlasData {
  frames: {
    [key: string]: FrameData;
  };
}

export type { AtlasData, FrameData, Scale, Transform };
