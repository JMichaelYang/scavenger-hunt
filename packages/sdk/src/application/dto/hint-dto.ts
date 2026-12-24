import type { Hint } from "../../domain/entity/hunt";

export interface HintDto {
  id: string;
  text: string;
  images: string[];
}

export function toHintDto(hint: Hint): HintDto {
  return { id: hint.id, text: hint.text, images: [...hint.images] };
}
