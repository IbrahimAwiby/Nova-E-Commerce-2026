import type { ImageRef } from "@/types";

export const PLACEHOLDER = "/placeholder.svg";

export const imgUrl = (img?: ImageRef | string | null): string => {
  if (!img) return PLACEHOLDER;
  if (typeof img === "string") return img || PLACEHOLDER;
  return img.url || PLACEHOLDER;
};
