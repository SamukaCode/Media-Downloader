import type { VideoInfo } from "../types/platform";

interface VideoPreviewProps {
  video: VideoInfo;
}

function formatViews(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M views`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K views`;
  return `${count} views`;
}

export default function VideoPreview({ video }: VideoPreviewProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-900">
      {video.thumbnail && (
        <div className="relative aspect-video w-full">
          <img
            src={video.thumbnail}
            alt={video.title}
            className="h-full w-full object-cover"
          />
          {video.durationFormatted && (
            <span className="absolute bottom-3 right-3 rounded-md bg-black/80 px-2 py-1 text-sm font-medium text-white">
              {video.durationFormatted}
            </span>
          )}
          <span className="absolute left-3 top-3 rounded-md bg-black/60 px-2 py-1 text-xs font-semibold text-white">
            {video.platform}
          </span>
        </div>
      )}
      <div className="p-5">
        <h2 className="text-lg font-semibold leading-snug text-white">
          {video.title}
        </h2>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-400">
          {video.channel && video.channel !== "Desconhecido" && (
            <span>{video.channel}</span>
          )}
          {video.viewCount !== null && video.viewCount > 0 && (
            <>
              {video.channel && video.channel !== "Desconhecido" && (
                <span className="text-gray-600">|</span>
              )}
              <span>{formatViews(video.viewCount)}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
