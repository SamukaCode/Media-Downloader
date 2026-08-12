import { useState } from "react";
import type { FormatOption, AudioOption, PlatformId } from "../types/platform";

interface DownloadButtonsProps {
  videoUrl: string;
  platform: PlatformId;
  videoFormats: FormatOption[];
  audioFormats: AudioOption[];
}

function Spinner() {
  return (
    <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

export default function DownloadButtons({
  videoUrl,
  platform,
  videoFormats,
  audioFormats,
}: DownloadButtonsProps) {
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"mp4" | "mp3">(
    videoFormats.length > 0 ? "mp4" : "mp3"
  );

  function handleDownload(format: "mp3" | "mp4", quality: string) {
    setDownloadingKey(`${format}-${quality}`);
    const params = new URLSearchParams({ url: videoUrl, platform, format, quality });
    const link = document.createElement("a");
    link.href = `/api/download?${params.toString()}`;
    link.click();
    setTimeout(() => setDownloadingKey(null), 5000);
  }

  const hasVideo = videoFormats.length > 0;
  const hasAudio = audioFormats.length > 0;

  if (!hasVideo && !hasAudio) {
    return (
      <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6 text-center text-gray-400">
        Nenhum formato de download disponível para este vídeo.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-900">
      <div className="flex border-b border-gray-800">
        {hasVideo && (
          <button
            onClick={() => setActiveTab("mp4")}
            className={`flex flex-1 items-center justify-center gap-2 px-4 py-3 text-sm font-semibold transition-colors ${
              activeTab === "mp4"
                ? "border-b-2 border-blue-500 bg-blue-600/20 text-blue-400"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            MP4 Video
          </button>
        )}
        {hasAudio && (
          <button
            onClick={() => setActiveTab("mp3")}
            className={`flex flex-1 items-center justify-center gap-2 px-4 py-3 text-sm font-semibold transition-colors ${
              activeTab === "mp3"
                ? "border-b-2 border-emerald-500 bg-emerald-600/20 text-emerald-400"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
            </svg>
            MP3 Audio
          </button>
        )}
      </div>

      <div className="p-4">
        {activeTab === "mp4" && hasVideo && (
          <div className="space-y-2">
            {videoFormats.map((fmt) => {
              const isThis = downloadingKey === `mp4-${fmt.height}`;
              return (
                <button
                  key={fmt.height}
                  onClick={() => handleDownload("mp4", String(fmt.height))}
                  disabled={downloadingKey !== null}
                  className={`flex w-full items-center justify-between rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 transition-all hover:border-blue-500 disabled:cursor-not-allowed ${downloadingKey !== null && !isThis ? "disabled:opacity-50" : ""}`}
                >
                  <div className="flex items-center gap-3">
                    {isThis ? (
                      <Spinner />
                    ) : (
                      <svg className="h-5 w-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                    )}
                    <span className="font-semibold text-white">{fmt.quality}</span>
                    {fmt.height >= 1080 && (
                      <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[10px] font-bold text-blue-400">HD</span>
                    )}
                    {fmt.height >= 2160 && (
                      <span className="rounded bg-purple-500/20 px-1.5 py-0.5 text-[10px] font-bold text-purple-400">4K</span>
                    )}
                  </div>
                  <span className="text-sm text-gray-400">{fmt.filesizeFormatted}</span>
                </button>
              );
            })}
          </div>
        )}

        {activeTab === "mp3" && hasAudio && (
          <div className="space-y-2">
            {audioFormats.map((fmt) => {
              const isThis = downloadingKey === `mp3-${fmt.bitrate}`;
              return (
                <button
                  key={fmt.bitrate}
                  onClick={() => handleDownload("mp3", String(fmt.bitrate))}
                  disabled={downloadingKey !== null}
                  className={`flex w-full items-center justify-between rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 transition-all hover:border-emerald-500 disabled:cursor-not-allowed ${downloadingKey !== null && !isThis ? "disabled:opacity-50" : ""}`}
                >
                  <div className="flex items-center gap-3">
                    {isThis ? (
                      <Spinner />
                    ) : (
                      <svg className="h-5 w-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                    )}
                    <span className="font-semibold text-white">{fmt.quality}</span>
                    {fmt.bitrate >= 320 && (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-400">HQ</span>
                    )}
                  </div>
                  <span className="text-sm text-gray-400">~{fmt.filesizeFormatted}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
