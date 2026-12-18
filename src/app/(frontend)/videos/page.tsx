import type { Metadata } from 'next'

import { LiteYouTube } from '../../../components/site/LiteYouTube'
import { Empty, PageHero, btnPrimary } from '../../../components/site/ui'
import { getPlaylists, getSettings, getVideos } from '../../../lib/data'
import { labelOf, videoCategories } from '../../../lib/options'
import type { Video } from '../../../payload-types'

export const metadata: Metadata = {
  title: 'Videos',
  description: 'Site activities, welding, hydrostatic testing and fabrication videos.',
  alternates: { canonical: '/videos' },
}

function VideoTile({ v }: { v: Video }) {
  return (
    <figure>
      <LiteYouTube id={v.youtubeId!} title={v.title} />
      <figcaption className="mt-3">
        <p className="text-[13.5px] text-mut">{v.category ? labelOf(videoCategories, v.category) : 'Video'}</p>
        <h3 className="text-lg font-bold">{v.title}</h3>
        {v.description && <p className="mt-1 text-[15px] text-mut">{v.description}</p>}
      </figcaption>
    </figure>
  )
}

export default async function VideosPage() {
  const [videos, playlists, s] = await Promise.all([getVideos(), getPlaylists(), getSettings()])
  const valid = videos.filter((v) => v.youtubeId)
  const byEpisode = (a: Video, b: Video) => (a.episode ?? 999) - (b.episode ?? 999)
  const byPlaylist = playlists.map((p) => ({ p, items: valid.filter((v) => (typeof v.playlist === 'object' ? v.playlist?.id : v.playlist) === p.id).sort(byEpisode) })).filter((g) => g.items.length)
  const loose = valid.filter((v) => !v.playlist || !byPlaylist.some((g) => g.items.includes(v)))
  return (
    <>
      <PageHero title="Videos" eyebrow="On site, on video" crumbs={[{ label: 'Videos', href: '/videos' }]}>
        Videos load from YouTube only when you press play.
      </PageHero>
      <section className="wrap py-14">
        {valid.length === 0 && <Empty>Videos will be added soon.</Empty>}
        {byPlaylist.map(({ p, items }) => (
          <section key={p.id} className="mb-14">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div><h2 className="text-2xl font-extrabold">{p.title}</h2>{p.description && <p className="text-mut">{p.description}</p>}</div>
              {p.youtubePlaylistUrl && <a href={p.youtubePlaylistUrl} target="_blank" rel="noopener noreferrer" className="link-arrow">Open playlist on YouTube →</a>}
            </div>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">{items.map((v) => <VideoTile key={v.id} v={v} />)}</div>
          </section>
        ))}
        {loose.length > 0 && (
          <section>
            {byPlaylist.length > 0 && <h2 className="mb-6 text-2xl font-extrabold">More videos</h2>}
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">{loose.map((v) => <VideoTile key={v.id} v={v} />)}</div>
          </section>
        )}
        {s.youtubeChannelUrl && <div className="mt-12"><a href={s.youtubeChannelUrl} target="_blank" rel="noopener noreferrer" className={btnPrimary}>Visit the YouTube channel</a></div>}
      </section>
    </>
  )
}
