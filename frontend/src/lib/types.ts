import type { KoanKey, SupportedLocale } from "@/lib/i18n";

export interface DialogueRequest {
  userInput: string;
  sessionId?: string;
}

export interface DialogueResponse {
  zenReply: string;
  sessionId: string;
  timestamp: number;
}

export interface KoanRequest {
  userInput: string;
  locale?: SupportedLocale;
}

export interface KoanResponse {
  koanKey: KoanKey;
  timestamp: number;
}

export type RealmState = "mountain" | "not-mountain" | "mountain-again";

export interface AudioState {
  isPlaying: boolean;
  currentTrack?: string;
  volume: number;
  layerVolumes: {
    base: number;
    ambient: number;
  };
}
