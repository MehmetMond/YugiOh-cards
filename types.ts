export interface YugiohCardData {
  id: string;
  name: string;
  type: string;
  desc: string;
  atk?: number;
  def?: number;
  level?: number;
  race: string;
  attribute?: string;
  imageUrl: string;
  rarity: 'Common' | 'Rare' | 'Super Rare' | 'Ultra Rare' | 'Secret Rare' | 'Ghost Rare';
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export type BlendMode = 'color-dodge' | 'overlay' | 'hard-light' | 'soft-light' | 'screen' | 'multiply' | 'difference' | 'exclusion' | 'luminosity';

export interface HoloConfig {
  foilOpacity: number;
  glareOpacity: number;
  blendMode: BlendMode;
  brightness: number;
  contrast: number;
  maskPattern: 'diagonal' | 'vertical' | 'radial' | 'secret-rare';
  rainbowSpeed: number; // For future animation, currently static
  isMasked: boolean; // Controls if the foil is clipped to the artwork frame
}