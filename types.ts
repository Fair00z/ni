
export interface StylePreset {
  id: string;
  label: string;
  prompt: string;
}

export type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3" | "3:4";

export interface AdvancedOptions {
  aspectRatio: AspectRatio;
  numberOfImages: number;
}
