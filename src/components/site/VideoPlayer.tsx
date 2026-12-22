import type { Video, VideoFile } from '../../payload-types'
import { LiteYouTube } from './LiteYouTube'

/** The uploaded file of a video entry, when it has one. */
export function videoFileOf(v: Video): VideoFile | null {
  return v.file && typeof v.file === 'object' && v.file.url ? v.file : null
}

/** True when the entry can be played: a YouTube link or an uploaded file. */
export const isPlayable = (v: Video) => !!v.youtubeId || !!videoFileOf(v)

/**
 * YouTube videos load the player only on click. Uploaded files use the browser's own player and
 * fetch only the first few seconds' worth of data until the visitor presses play.
 */
export function VideoPlayer({ video }: { video: Video }) {
  if (video.youtubeId) return <LiteYouTube id={video.youtubeId} title={video.title} />
  const file = videoFileOf(video)
  if (!file?.url) return null
  return (
    <div className="relative aspect-video overflow-hidden rounded-xl bg-black">
      <video
        controls
        playsInline
        preload="metadata"
        className="absolute inset-0 h-full w-full"
        aria-label={video.title}
      >
        {/* #t=0.1 makes Safari show the first frame as a preview. */}
        <source src={`${file.url}#t=0.1`} type={file.mimeType ?? 'video/mp4'} />
        Your browser cannot play this video.
      </video>
    </div>
  )
}
