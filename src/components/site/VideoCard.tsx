import { labelOf, videoCategories } from '../../lib/options'
import { youtubeThumb } from '../../lib/youtube'
import type { Video } from '../../payload-types'
import { IconPlay } from './Icons'
import { videoFileOf, VideoPlayer } from './VideoPlayer'

/** Links straight to YouTube. Thumbnails come from YouTube's image server; no player loads until clicked on the videos page. */
export function VideoCard({ video }: { video: Video }) {
  if (!video.youtubeId) {
    // Uploaded file: play it in place.
    if (!videoFileOf(video)) return null
    return (
      <div>
        <VideoPlayer video={video} />
        <p className="mt-3 text-[13.5px] text-mut">{video.category ? labelOf(videoCategories, video.category) : 'Video'}</p>
        <h3 className="mt-0.5 text-lg font-bold">{video.title}</h3>
      </div>
    )
  }
  return (
    <a href={`https://www.youtube.com/watch?v=${video.youtubeId}`} target="_blank" rel="noopener noreferrer" className="group block no-underline">
      <div className="relative aspect-video overflow-hidden rounded-xl bg-steel-2">
        <img src={youtubeThumb(video.youtubeId)} alt="" loading="lazy" className="h-full w-full object-cover transition group-hover:scale-[1.03]" />
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-accent text-white shadow-lg"><IconPlay /></span>
        </span>
      </div>
      <p className="mt-3 text-[13.5px] text-mut">{video.category ? labelOf(videoCategories, video.category) : 'Video'}</p>
      <h3 className="mt-0.5 text-lg font-bold group-hover:underline">{video.title}</h3>
    </a>
  )
}
