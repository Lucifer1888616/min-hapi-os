/** HapiPlayer: synthesised Commonwealth radio, and local media you choose yourself. */
import { useEffect, useRef, useState } from 'react';
import { stopMusic } from '../audio/sound';
import { RadioTuner } from './LogosPage';
import type { AppProps } from './registry';

interface Track { name: string; url: string; video: boolean; }

export function Player(_: AppProps) {
  const [tab, setTab] = useState<'radio' | 'local'>('radio');
  const [tracks, setTracks] = useState<Track[]>([]);
  const [at, setAt] = useState(0);
  const urls = useRef<string[]>([]);
  useEffect(() => () => { stopMusic(); urls.current.forEach(URL.revokeObjectURL); }, []);
  const add = (files: FileList | null) => {
    const fresh = [...(files ?? [])].map((f) => ({ name: f.name, url: URL.createObjectURL(f), video: f.type.startsWith('video/') }));
    urls.current.push(...fresh.map((t) => t.url));
    setTracks((t) => [...t, ...fresh]);
  };
  const track = tracks[at];
  return (
    <div className="player">
      <nav className="subtabs"><button className={tab === 'radio' ? 'on' : ''} onClick={() => setTab('radio')}>Commonwealth Radio</button><button className={tab === 'local' ? 'on' : ''} onClick={() => { stopMusic(); setTab('local'); }}>My media</button></nav>
      {tab === 'radio' ? <div className="pad"><RadioTuner /></div> : (
        <div className="pad scroll">
          <label>Add music or video files <input type="file" multiple accept="audio/*,video/*" onChange={(e) => add(e.target.files)} /></label>
          <p className="small">Only the files you pick are read, and only while the player is open.</p>
          {track && (track.video ? <video key={track.url} src={track.url} controls autoPlay onEnded={() => setAt((at + 1) % tracks.length)} /> : <audio key={track.url} src={track.url} controls autoPlay onEnded={() => setAt((at + 1) % tracks.length)} />)}
          <ol>{tracks.map((t, i) => <li key={t.url}><button className={i === at ? 'on' : ''} onClick={() => setAt(i)}>{t.name}</button></li>)}</ol>
        </div>
      )}
    </div>
  );
}
