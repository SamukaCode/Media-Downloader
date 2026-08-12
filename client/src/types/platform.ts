export type PlatformId = "youtube" | "facebook" | "instagram" | "tiktok";

export interface PlatformInfo {
  id: PlatformId;
  name: string;
  color: string;
  hoverColor: string;
  icon: string;
}

export const PLATFORMS: PlatformInfo[] = [
  {
    id: "youtube",
    name: "YouTube",
    color: "bg-red-600",
    hoverColor: "hover:border-red-500",
    icon: "youtube",
  },
  {
    id: "facebook",
    name: "Facebook",
    color: "bg-blue-600",
    hoverColor: "hover:border-blue-500",
    icon: "facebook",
  },
  {
    id: "instagram",
    name: "Instagram",
    color: "bg-pink-600",
    hoverColor: "hover:border-pink-500",
    icon: "instagram",
  },
  {
    id: "tiktok",
    name: "TikTok",
    color: "bg-gray-800",
    hoverColor: "hover:border-gray-400",
    icon: "tiktok",
  },
];

export interface FormatOption {
  quality: string;
  height: number;
  filesize: number;
  filesizeFormatted: string;
}

export interface AudioOption {
  quality: string;
  bitrate: number;
  filesize: number;
  filesizeFormatted: string;
}

export interface VideoInfo {
  platform: string;
  title: string;
  thumbnail: string;
  duration: number | null;
  durationFormatted: string | null;
  channel: string;
  viewCount: number | null;
  videoFormats: FormatOption[];
  audioFormats: AudioOption[];
}
