import type * as THREE from "three";

export const CARD_POLY: ReadonlyArray<[number, number]>;
export const DEFAULT_CARD: Record<string, unknown>;
export const DEFAULT_LANYARD: Record<string, unknown>;

export function traceCardPath(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  pad?: number,
  rad?: number,
  mirror?: boolean
): void;

export interface LanyardIdCardOptions {
  container: HTMLElement;
  fontFamily?: string;
  showCase?: boolean;
  cardScale?: number;
  anchorX?: number;
  initialSwing?: boolean;
  autoSpin?: boolean;
  autoSpinSpeed?: number;
  breeze?: number;
  physicsPreset?: "realistic" | "floaty" | "snappy";
  windowPointerEvents?: boolean;
  onBeforeStep?: (instance: LanyardIdCard, dt: number) => void;
  onFlip?: (isBack: boolean) => void;
  onReveal?: (type: string) => void;
  drawFront?: (g: CanvasRenderingContext2D, cardData: Record<string, unknown>) => void;
  drawFrontOverlay?: (g: CanvasRenderingContext2D, cardData: Record<string, unknown>) => void;
  drawBack?: (g: CanvasRenderingContext2D, cardData: Record<string, unknown>) => void;
  card?: Record<string, unknown>;
  lanyard?: Record<string, unknown>;
}

export class LanyardIdCard {
  AX: number;
  AY: number;
  CO: number;
  N: number;
  seg: number;
  hw: number;
  hh: number;
  cardGroup: THREE.Group;
  clip: THREE.Group;

  constructor(three: typeof THREE, options: LanyardIdCardOptions);

  resize(): void;
  playAnimation(
    type?:
      | "dropIn"
      | "goldenAscension"
      | "spiralBurst"
      | "prismFlip"
      | "showcaseSpin"
      | "celebrate"
  ): void;
  setAutoSpin(enabled: boolean, speed?: number): void;
  setBreeze(strength: number): void;
  setPhysicsPreset(preset: "realistic" | "floaty" | "snappy"): void;
  flip(): void;
  impulse(vx?: number, vy?: number, spin?: number): void;
  resetPhysics(): void;
  setShowCase(show: boolean): void;
  setVisible(visible: boolean): void;
  setDynamicAnchor(ax: number, ayExtra?: number, scaleFactor?: number): void;
  updateCard(partial: Record<string, unknown>): void;
  updateLanyard(partial: Record<string, unknown>): void;
  downloadPNG(side?: "front" | "back", filename?: string): void;
  exportConfig(): Record<string, unknown>;
  destroy(): void;
}
