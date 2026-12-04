import { Platform } from "../utils/validation";

export interface PlatformConfig {
  name: string;
  extraArgs: string[];
  supportsAudio: boolean;
  supportsVideo: boolean;
  defaultVideoHeight: number;
  availableHeights: number[];
  audioBitrates: number[];
  retries?: number;
}

const configs: Record<Platform, PlatformConfig> = {
  youtube: {
    name: "YouTube",
    // YouTube exige um runtime JS para resolver as assinaturas dos vídeos
    extraArgs: ["--js-runtimes", "node"],
    supportsAudio: true,
    supportsVideo: true,
    defaultVideoHeight: 720,
    availableHeights: [360, 480, 720, 1080, 1440, 2160],
    audioBitrates: [128, 192, 320],
  },
  facebook: {
    name: "Facebook",
    extraArgs: ["--no-check-certificates"],
    supportsAudio: true,
    supportsVideo: true,
    defaultVideoHeight: 720,
    availableHeights: [360, 480, 720, 1080],
    audioBitrates: [128, 192],
  },
  instagram: {
    name: "Instagram",
    extraArgs: ["--no-check-certificates"],
    supportsAudio: true,
    supportsVideo: true,
    defaultVideoHeight: 720,
    availableHeights: [360, 720, 1080],
    audioBitrates: [128, 192],
  },
  tiktok: {
    name: "TikTok",
    extraArgs: ["--no-check-certificates"],
    supportsAudio: true,
    supportsVideo: true,
    defaultVideoHeight: 720,
    availableHeights: [360, 720, 1080],
    audioBitrates: [128, 192],
    retries: 2,
  },
};

export function getPlatformConfig(platform: Platform): PlatformConfig {
  return configs[platform];
}
