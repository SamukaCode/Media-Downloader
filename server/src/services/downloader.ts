import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";
import { Platform } from "../utils/validation";
import { getPlatformConfig } from "./platformConfig";

const FFMPEG_DIR = path.join(
  os.homedir(),
  "AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0-full_build/bin"
);

function getSpawnEnv(): NodeJS.ProcessEnv {
  const currentPath = process.env.PATH || "";
  if (fs.existsSync(FFMPEG_DIR)) {
    return { ...process.env, PATH: `${FFMPEG_DIR};${currentPath}` } as NodeJS.ProcessEnv;
  }
  return process.env as NodeJS.ProcessEnv;
}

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

function formatDuration(seconds: number): string {
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

function formatFileSize(bytes: number): string {
  if (bytes <= 0) return "~";
  if (bytes >= 1_073_741_824) return `${(bytes / 1_073_741_824).toFixed(1)} GB`;
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(1)} MB`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}

function heightLabel(h: number): string {
  if (h >= 2160) return "4K";
  if (h >= 1440) return "2K";
  return `${h}p`;
}

function extractVideoFormats(
  formats: any[],
  duration: number | null,
  allowedHeights: number[]
): FormatOption[] {
  const result: FormatOption[] = [];

  const videoFormats = formats.filter((f: any) => {
    if (f.vcodec && f.vcodec !== "none") return true;
    if (f.ext === "mp4") return true;
    return false;
  });

  if (videoFormats.length === 0) return result;

  for (const height of allowedHeights) {
    const candidates = videoFormats.filter((f: any) => f.height === height);
    if (candidates.length === 0) continue;

    candidates.sort(
      (a: any, b: any) =>
        (b.filesize || b.filesize_approx || 0) - (a.filesize || a.filesize_approx || 0)
    );

    const best = candidates[0];
    const videoSize = best.filesize || best.filesize_approx || 0;
    const isCombined = best.acodec && best.acodec !== "none";
    const audioSize = isCombined ? 0 : duration ? (128_000 / 8) * duration : 0;

    result.push({
      quality: heightLabel(height),
      height,
      filesize: videoSize + audioSize,
      filesizeFormatted: formatFileSize(videoSize + audioSize),
    });
  }

  if (result.length > 0) return result;

  const withHeight = videoFormats
    .filter((f: any) => f.height && f.height > 0)
    .sort((a: any, b: any) => (b.height || 0) - (a.height || 0));

  const seenHeights = new Set<number>();
  for (const f of withHeight) {
    if (seenHeights.has(f.height)) continue;
    seenHeights.add(f.height);

    const size = f.filesize || f.filesize_approx || 0;
    const isCombined = f.acodec && f.acodec !== "none";
    const audioSize = isCombined ? 0 : duration ? (128_000 / 8) * duration : 0;

    result.push({
      quality: heightLabel(f.height),
      height: f.height,
      filesize: size + audioSize,
      filesizeFormatted: formatFileSize(size + audioSize),
    });
  }

  if (result.length > 0) return result;

  videoFormats.sort(
    (a: any, b: any) =>
      (b.filesize || b.filesize_approx || b.tbr || 0) -
      (a.filesize || a.filesize_approx || a.tbr || 0)
  );

  const seenKeys = new Set<string>();
  for (const f of videoFormats) {
    const note = f.format_note || f.format_id || "";
    const key = note.toLowerCase();
    if (!key || seenKeys.has(key)) continue;
    seenKeys.add(key);

    const size = f.filesize || f.filesize_approx || 0;
    let quality: string;
    let syntheticHeight: number;

    if (key === "hd" || key.includes("hd")) {
      quality = "HD (720p)";
      syntheticHeight = 720;
    } else if (key === "sd" || key.includes("sd")) {
      quality = "SD (360p)";
      syntheticHeight = 360;
    } else {
      quality = note || "Video";
      syntheticHeight = 480;
    }

    result.push({
      quality,
      height: syntheticHeight,
      filesize: size,
      filesizeFormatted: formatFileSize(size),
    });
  }

  return result;
}

function buildAudioFormats(duration: number | null, bitrates: number[]): AudioOption[] {
  return bitrates.map((kbps) => {
    const size = duration ? ((kbps * 1000) / 8) * duration : 0;
    return {
      quality: `${kbps} kbps`,
      bitrate: kbps,
      filesize: size,
      filesizeFormatted: formatFileSize(size),
    };
  });
}

const PLATFORM_ERROR_MESSAGES: Record<string, Record<string, string>> = {
  youtube: {
    "Sign in": "Este vídeo do YouTube requer login para ser acessado.",
    "Private video": "Este vídeo do YouTube é privado.",
    "Video unavailable": "Este vídeo do YouTube não está disponível.",
  },
  facebook: {
    "login": "Este vídeo do Facebook requer login para ser acessado.",
    "private": "Este vídeo do Facebook é privado e não pode ser baixado.",
  },
  instagram: {
    "login": "Este conteúdo do Instagram requer login. Vídeos de contas privadas não podem ser baixados.",
    "404": "Este conteúdo do Instagram não foi encontrado.",
  },
  tiktok: {
    "private": "Este vídeo do TikTok é privado.",
    "removed": "Este vídeo do TikTok foi removido.",
  },
};

function getReadableError(
  platform: Platform,
  stderr: string,
  action: "info" | "download" = "info"
): string {
  console.error(`[yt-dlp:${platform}:${action}]`, stderr.trim().split("\n").slice(-5).join("\n"));
  const platformErrors = PLATFORM_ERROR_MESSAGES[platform] || {};
  const lowerStderr = stderr.toLowerCase();

  for (const [keyword, message] of Object.entries(platformErrors)) {
    if (lowerStderr.includes(keyword.toLowerCase())) {
      return message;
    }
  }

  const config = getPlatformConfig(platform);
  if (action === "download") {
    return `Falha ao baixar o vídeo do ${config.name}. Tente novamente em instantes ou escolha outra qualidade.`;
  }
  return `Falha ao buscar informações do ${config.name}. O vídeo pode estar indisponível ou com acesso restrito.`;
}

function runYtDlp(args: string[]): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const proc = spawn("yt-dlp", args, { env: getSpawnEnv() });

    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (data: Buffer) => {
      stdout += data.toString();
    });
    proc.stderr.on("data", (data: Buffer) => {
      stderr += data.toString();
    });

    proc.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(stderr));
        return;
      }
      resolve({ stdout, stderr });
    });

    proc.on("error", (err) => {
      reject(new Error(`Falha ao executar yt-dlp: ${err.message}. O yt-dlp está instalado?`));
    });
  });
}

export async function getVideoInfo(
  url: string,
  platform: Platform
): Promise<VideoInfo> {
  const config = getPlatformConfig(platform);
  const maxRetries = config.retries ?? 0;

  const args = [
    "--dump-json",
    "--no-download",
    "--no-warnings",
    ...config.extraArgs,
    url,
  ];

  let lastError = "";

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const { stdout } = await runYtDlp(args);
      const meta = JSON.parse(stdout);
      const duration = meta.duration || null;

      const videoFormats = extractVideoFormats(
        meta.formats || [],
        duration,
        config.availableHeights
      );

      const audioFormats = config.supportsAudio
        ? buildAudioFormats(duration, config.audioBitrates)
        : [];

      return {
        platform: config.name,
        title: meta.title || "Sem título",
        thumbnail:
          meta.thumbnail ||
          (meta.thumbnails && meta.thumbnails.length > 0
            ? meta.thumbnails[meta.thumbnails.length - 1].url
            : ""),
        duration,
        durationFormatted: duration ? formatDuration(duration) : null,
        channel: meta.channel || meta.uploader || meta.creator || "Desconhecido",
        viewCount: meta.view_count || null,
        videoFormats,
        audioFormats,
      };
    } catch (err: any) {
      lastError = err.message || "";
      if (attempt < maxRetries) continue;
    }
  }

  throw new Error(getReadableError(platform, lastError));
}

function getTempFilePath(ext: string): string {
  const id = crypto.randomBytes(8).toString("hex");
  return path.join(os.tmpdir(), `ytdl-${id}.${ext}`);
}

function attemptDownload(
  url: string,
  config: ReturnType<typeof getPlatformConfig>,
  format: "mp3" | "mp4",
  quality?: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    const tempPath = getTempFilePath(format);
    const args: string[] = [...config.extraArgs];

    if (fs.existsSync(FFMPEG_DIR)) {
      args.push("--ffmpeg-location", FFMPEG_DIR);
    }

    if (format === "mp3") {
      const bitrate = quality || "128";
      args.push(
        "-x",
        "--audio-format", "mp3",
        "--audio-quality", `${bitrate}K`,
        "-o", tempPath
      );
    } else {
      const height = quality || String(config.defaultVideoHeight);
      args.push(
        "-f",
        `bestvideo[height<=${height}]+bestaudio/best[height<=${height}]/bestvideo+bestaudio/best`,
        "--merge-output-format", "mp4",
        "-o", tempPath
      );
    }

    args.push(url);

    const proc = spawn("yt-dlp", args, { env: getSpawnEnv() });

    let stderr = "";
    proc.stderr.on("data", (data: Buffer) => {
      stderr += data.toString();
    });

    proc.on("close", (code) => {
      if (code !== 0) {
        fs.unlink(tempPath, () => {});
        reject(new Error(stderr));
        return;
      }
      if (!fs.existsSync(tempPath)) {
        reject(new Error("Download concluído mas o arquivo não foi encontrado."));
        return;
      }
      resolve(tempPath);
    });

    proc.on("error", (err) => {
      fs.unlink(tempPath, () => {});
      reject(new Error(`Falha ao executar yt-dlp: ${err.message}`));
    });
  });
}

export async function downloadToFile(
  url: string,
  platform: Platform,
  format: "mp3" | "mp4",
  quality?: string
): Promise<string> {
  const config = getPlatformConfig(platform);
  const maxRetries = config.retries ?? 0;
  let lastError = "";

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await attemptDownload(url, config, format, quality);
    } catch (err: any) {
      lastError = err.message || "";
      if (attempt < maxRetries) continue;
    }
  }

  throw new Error(getReadableError(platform, lastError, "download"));
}
