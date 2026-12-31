import { Link } from 'react-router-dom';
import { Pause, Play } from '@phosphor-icons/react';
import { useGlobalMusic } from '../../components/GlobalMusic';
import type { CatalogSong } from '../../data/music';
import { RailArrows } from '../../components/RailArrows';

/** Release rail: real catalogue songs with previews via the GlobalMusic player. */
export function MusicRail({ songs }: { songs: CatalogSong[] }) {
  const music = useGlobalMusic();
  return (
    <RailArrows label="music releases">
      <div className="em-rail" style={{ '--col': 'min(58vw, 210px)' } as React.CSSProperties}>
      {songs.map((song) => {
        const isActive =
          music.activeSong?.slug === song.slug || music.activeTitle.toLowerCase() === song.title.toLowerCase();
        const playing = isActive && music.isPlaying;
        return (
          <article key={song.slug} className="em-track">
            <button
              type="button"
              className="em-track-cover"
              onClick={() => (playing ? music.pause() : music.playTrack(song.src, song.title))}
              aria-label={playing ? `Pause preview of ${song.title}` : `Play preview of ${song.title}`}
            >
              <img src={song.cover} alt={`${song.title} cover art`} width={320} height={320} loading="lazy" decoding="async" />
              <span className="play">{playing ? <Pause size={20} weight="fill" /> : <Play size={20} weight="fill" />}</span>
            </button>
            <b>{song.title}</b>
            <small>{playing ? 'Playing preview' : 'Preview'}</small>
            <Link className="em-track-link" to={`/song/${song.slug}`}>
              Song page →
            </Link>
          </article>
        );
      })}
      </div>
    </RailArrows>
  );
}
