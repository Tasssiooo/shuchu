import type {
  FrameData,
  ParsedFrameData,
  Rotation,
  Scale,
  Translation,
} from "@/types/atlas";

import { Dimensions } from "react-native";

class FrameDataParser {
  private rx = 0;
  private ry = 0;
  private w = 0;
  private h = 0;
  private scale = 1;
  private tx = 0;
  private ty = 0;
  private rotation = 0;

  private get screenWidth() {
    return Dimensions.get("window").width;
  }

  private get screenHeight() {
    return Dimensions.get("window").height;
  }

  //constructor() {}

  private _scale(value: Scale): number {
    if (typeof value === "number") return value;

    switch (value) {
      case "screen":
        return this.screenWidth / this.w;
      default:
        throw new Error(`Unknown scale: ${value}`);
    }
  }
  private _rotation(value: Rotation): number {
    if (typeof value === "number") return value;

    switch (value) {
      default:
        throw new Error(`Unknown rotation: ${value}`);
    }
  }
  private _x(value: Translation): number {
    if (typeof value === "number") return value;

    const width = this.w * this.scale;

    switch (value) {
      case "center":
        return (this.screenWidth - width) / 2;
      default:
        throw new Error(`Unknown translateX: ${value}`);
    }
  }
  private _y(value: Translation): number {
    if (typeof value === "number") return value;

    const height = this.h * this.scale;

    switch (value) {
      case "center":
        return (this.screenHeight - height) / 2;
      default:
        throw new Error(`Unknown translateY: ${value}`);
    }
  }

  public parse({
    id, // The id must be the sprite name!
    rect,
    transform,
    gestures,
    children,
  }: FrameData & { id: string }): ParsedFrameData {
    this.rx = rect.x;
    this.ry = rect.y;
    this.w = rect.w;
    this.h = rect.h;

    this.scale = this._scale(transform.scale);
    this.rotation = this._rotation(transform.rotation);
    this.tx = this._x(transform.x);
    this.ty = this._y(transform.y);

    const parsedFrameData: ParsedFrameData = {
      id,
      rect: {
        x: this.rx,
        y: this.ry,
        w: this.w,
        h: this.h,
      },
      transform: {
        scale: this.scale,
        rotation: this.rotation,
        x: this.tx,
        y: this.ty,
      },
      gestures: gestures,
      children: children
        ? Object.fromEntries(
            Object.entries(children).map(([key, child]) => [
              key,
              this.parse({ id: key, ...child }),
            ]),
          )
        : undefined,
    };

    return parsedFrameData;
  }
}

export { FrameDataParser };
