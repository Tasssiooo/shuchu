import type { FrameData, Scale, Transform } from "@/types/atlas";

import { Dimensions } from "react-native";

class FrameDataParser {
  private x = 0;
  private y = 0;
  private w = 0;
  private h = 0;
  private scale = 1;
  private tx = 0;
  private ty = 0;
  private rotation = 0;

  private get screenWidth() {
    return Dimensions.get("window").width;
  }

  constructor({ frame, transform }: FrameData) {
    this.x = frame.x;
    this.y = frame.y;
    this.w = frame.w;
    this.h = frame.h;

    this.scale = this.parseScale(transform.scale);
    this.tx = this.parseTransform(transform.x);
    this.ty = this.parseTransform(transform.y);
  }

  private parseScale(value: Scale) {
    if (typeof value === "number") return value;

    switch (value) {
      case "screen":
        return this.screenWidth / this.w;
      default:
        throw new Error(`Unknown scale: ${value}`);
    }
  }
  private parseTransform(value: Transform) {
    if (typeof value === "number") return value;

    switch (value) {
      case "center":
        return (this.screenWidth - this.w * this.scale) / 2;
      default:
        throw new Error(`Unknown transform: ${value}`);
    }
  }
  public getParsed() {
    return {
      w: this.w,
      h: this.h,
      x: this.x,
      y: this.y,
      tx: this.tx,
      ty: this.ty,
      scale: this.scale,
      rotation: this.rotation,
    };
  }
}

export { FrameDataParser };
