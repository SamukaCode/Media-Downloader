import { useState } from "react";
import axios from "axios";
import PlatformSelector from "./components/PlatformSelector";
import UrlInput from "./components/UrlInput";
import VideoPreview from "./components/VideoPreview";
import DownloadButtons from "./components/DownloadButtons";
import type { PlatformId, VideoInfo } from "./types/platform";
import { PLATFORMS } from "./types/platform";

export default function App() {
  const [platform, setPlatform] = useState<PlatformId | null>(null);
  const [video, setVideo] = useState<VideoInfo | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const platformName = platform
    ? PLATFORMS.find((p) => p.id === platform)?.name || platform
    : "";

  function handlePlatformSelect(p: PlatformId) {
    setPlatform(p);
    setVideo(null);
    setVideoUrl("");
    setError("");
  }

  async function handleSearch(url: string) {
    if (!platform) return;

    setLoading(true);
    setError("");
    setVideo(null);

    try {
      const response = await axios.post<VideoInfo>("/api/info", { url, platform });
      setVideo(response.data);
      setVideoUrl(url);
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError(`Erro ao buscar informações do ${platformName}. Tente novamente.`);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:py-16">
        <header className="mb-10 text-center">
          <div className="mb-4 flex items-center justify-center gap-3">
            <svg className="h-9 w-9 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <h1 className="text-3xl font-bold text-white">
              Media Downloader
            </h1>
          </div>
          <p className="text-gray-400">
            Baixe vídeos do YouTube, Facebook, Instagram e TikTok em MP3 ou MP4
          </p>
        </header>

        <div className="space-y-6">
          <div>
            <p className="mb-3 text-sm font-medium text-gray-400">
              Selecione a plataforma:
            </p>
            <PlatformSelector selected={platform} onSelect={handlePlatformSelect} />
          </div>

          {platform && (
            <UrlInput
              key={platform}
              platform={platform}
              onSearch={handleSearch}
              loading={loading}
            />
          )}
        </div>

        {loading && (
          <div className="mt-8 flex items-center justify-center gap-3 text-gray-400">
            <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span>Buscando vídeo no {platformName}...</span>
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-center text-red-400">
            {error}
          </div>
        )}

        {video && platform && (
          <div className="mt-8 space-y-6">
            <VideoPreview video={video} />
            <DownloadButtons
              videoUrl={videoUrl}
              platform={platform}
              videoFormats={video.videoFormats}
              audioFormats={video.audioFormats}
            />
          </div>
        )}

        <footer className="mt-16 text-center text-sm text-gray-600">
          Use apenas para baixar conteúdos permitidos. Respeite os direitos autorais.
        </footer>
      </div>
    </div>
  );
}
