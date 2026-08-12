export type Platform = "youtube" | "facebook" | "instagram" | "tiktok";

const PLATFORM_PATTERNS: Record<Platform, RegExp[]> = {
  youtube: [
    /^(?:https?:\/\/)?(?:www\.)?youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)([a-zA-Z0-9_-]{11})/,
    /^(?:https?:\/\/)?youtu\.be\/([a-zA-Z0-9_-]{11})/,
  ],
  facebook: [
    /^(?:https?:\/\/)?(?:www\.)?facebook\.com\/watch\/?/,
    /^(?:https?:\/\/)?(?:www\.)?facebook\.com\/reel\//,
    /^(?:https?:\/\/)?(?:www\.)?facebook\.com\/[^/]+\/videos\//,
    /^(?:https?:\/\/)?(?:www\.)?facebook\.com\/share\/v\//,
    /^(?:https?:\/\/)?fb\.watch\//,
  ],
  instagram: [
    /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/p\//,
    /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/reel\//,
    /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/tv\//,
    /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/reels?\//,
  ],
  tiktok: [
    /^(?:https?:\/\/)?(?:www\.)?tiktok\.com\/@[^/]+\/video\//,
    /^(?:https?:\/\/)?vm\.tiktok\.com\//,
    /^(?:https?:\/\/)?(?:www\.)?tiktok\.com\/t\//,
  ],
};

export const VALID_PLATFORMS: Platform[] = ["youtube", "facebook", "instagram", "tiktok"];

export function isValidPlatform(platform: string): platform is Platform {
  return VALID_PLATFORMS.includes(platform as Platform);
}

export function isValidUrlForPlatform(url: string, platform: Platform): boolean {
  const patterns = PLATFORM_PATTERNS[platform];
  return patterns.some((regex) => regex.test(url.trim()));
}
