import { useEffect, useRef, useState } from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { studioAudio } from '../../lib/studioAudio';
import type { AspectFormat, AudioTrack, StudioProject } from '../../types/studio';

interface EditorPreviewViewProps {
  project: StudioProject;
}

function formatTimecode(sec: number): string {
  const whole = Math.floor(sec);
  const tenths = Math.floor((sec - whole) * 10);
  const mm = Math.floor(whole / 60)
    .toString()
    .padStart(2, '0');
  const ss = (whole % 60).toString().padStart(2, '0');
  return `${mm}:${ss}.${tenths}`;
}

function dbToVolume(db: number): number {
  if (db <= -30) return 0;
  return Math.max(0, Math.min(1, Math.pow(10, db / 20)));
}

const KEYWORD_REGEX =
  /(\d+[.,]?\d*\s?(?:K|MP|GB|TB|Hz|M|m|°|W|ms|FPS|dB|%|cm|mm)?|IP\d+|Wi-Fi|FullHD|2K|4K|360°?|350°?|80°?|30M|Pro|HD|RGB|DDR)/gi;

function HighlightedReelCaption({ text }: { text: string }) {
  const parts = text.split(KEYWORD_REGEX);
  return (
    <p
      className="text-center font-sans text-[19px] font-black leading-tight tracking-tight text-white"
      style={{
        WebkitTextStroke: '1.2px #000000',
        textShadow:
          '0 2px 0 #000, 0 -2px 0 #000, 2px 0 0 #000, -2px 0 0 #000, 2px 2px 0 #000, -2px -2px 0 #000, 0 5px 14px rgba(0,0,0,0.65)',
      }}
    >
      {parts.map((part, idx) => {
        const isKeyword =
          part.length > 0 && new RegExp(`^${KEYWORD_REGEX.source}$`, 'i').test(part);
        return (
          <span key={idx} className={isKeyword ? 'text-[#FACC15]' : 'text-white'}>
            {part}
          </span>
        );
      })}
    </p>
  );
}

export function EditorPreviewView({ project }: EditorPreviewViewProps) {
  const [aspect, setAspect] = useState<AspectFormat>('9:16');
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [tracks, setTracks] = useState<AudioTrack[]>(project.audioTracks);
  const [audioDuration, setAudioDuration] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastSceneIdRef = useRef<string>('');

  const effectiveDuration = Math.max(project.durationSec, audioDuration ?? 0);

  useEffect(() => {
    setTracks(project.audioTracks);
    setCurrentTime(0);
    setIsPlaying(false);
    setAudioDuration(null);
    studioAudio.stopMusic();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [project.id, project.audioTracks]);

  // Sync mixer levels to both real MP3 Voice (A1) and WebAudio Music/SFX (A2/A3/A6)
  useEffect(() => {
    const hasSolo = tracks.some((t) => t.solo);
    const isTrackAudible = (id: AudioTrack['id']) => {
      const tr = tracks.find((t) => t.id === id);
      if (!tr) return true;
      return !tr.muted && (!hasSolo || tr.solo);
    };

    const voiceTrack = tracks.find((t) => t.id === 'A1');
    const musicTrack = tracks.find((t) => t.id === 'A2');
    const sfxTrack = tracks.find((t) => t.id === 'A3');

    if (audioRef.current) {
      audioRef.current.muted = !isTrackAudible('A1');
      audioRef.current.volume = voiceTrack ? dbToVolume(voiceTrack.gainDb) : 1;
    }

    const musicVol = isTrackAudible('A2') && musicTrack ? dbToVolume(musicTrack.gainDb) : 0;
    const sfxVol = isTrackAudible('A3') && sfxTrack ? dbToVolume(sfxTrack.gainDb) : 0;
    studioAudio.setLevels(musicVol, sfxVol);
  }, [tracks]);

  // Real audio + tech music bed playback
  useEffect(() => {
    const el = audioRef.current;
    if (isPlaying) {
      studioAudio.startMusic();
      if (el && project.voiceoverUrl) {
        if (Math.abs(el.currentTime - currentTime) > 0.35) {
          el.currentTime = Math.min(currentTime, el.duration || currentTime);
        }
        el.play().catch(() => {});
      }
    } else {
      studioAudio.stopMusic();
      if (el) el.pause();
    }
    return () => {
      studioAudio.stopMusic();
    };
  }, [isPlaying, project.voiceoverUrl]);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      const el = audioRef.current;
      if (el && project.voiceoverUrl && !el.paused && !el.ended) {
        setCurrentTime(Number(el.currentTime.toFixed(1)));
        return;
      }
      setCurrentTime((prev) => {
        const next = prev + 0.1;
        if (next >= effectiveDuration) {
          setIsPlaying(false);
          return 0;
        }
        return Number(next.toFixed(1));
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [isPlaying, effectiveDuration, project.voiceoverUrl]);

  const handleSeek = (val: number) => {
    setCurrentTime(val);
    if (audioRef.current && project.voiceoverUrl) {
      audioRef.current.currentTime = Math.min(val, audioRef.current.duration || val);
    }
  };

  const activeScene =
    project.scenes.find((s) => currentTime >= s.startSec && currentTime < s.endSec) ??
    project.scenes[project.scenes.length - 1];

  const activeScript = project.script.find(
    (s) => currentTime >= s.startSec && currentTime < s.endSec
  );

  // Trigger subtle SFX whoosh / feature ping on scene change while playing
  useEffect(() => {
    if (!isPlaying || !activeScene) return;
    if (lastSceneIdRef.current && lastSceneIdRef.current !== activeScene.id) {
      studioAudio.playWhoosh();
      if (activeScene.pipEnabled || activeScene.lensFlareEnabled) {
        window.setTimeout(() => studioAudio.playFeaturePing(), 180);
      }
    }
    lastSceneIdRef.current = activeScene.id;
  }, [activeScene, isPlaying]);

  const sceneProgress = Math.max(
    0,
    Math.min(1, (currentTime - activeScene.startSec) / Math.max(0.5, activeScene.durationSec))
  );

  const themeMode = activeScene.themeMode ?? 'clean_light';
  const isNight = themeMode === 'night' || activeScene.lensFlareEnabled;
  const isWhiteOutro = themeMode === 'white_outro' || activeScene.index === project.scenes.length;
  const isPipScene = Boolean(activeScene.pipEnabled || activeScene.sceneType === 'smart_pip');

  // Dynamic camera motion for clean commercial feel
  const scale =
    activeScene.cameraMotion === 'macro_zoom'
      ? 1.18 + sceneProgress * 0.24
      : activeScene.cameraMotion === 'zoom_out'
        ? 1.2 - sceneProgress * 0.14
        : 1.0 + sceneProgress * 0.14;
  const translateX =
    activeScene.cameraMotion === 'pan_right' ? -14 + sceneProgress * 28 : 0;
  const rotateDeg =
    activeScene.cameraMotion === 'orbital_tilt' || activeScene.cameraMotion === 'tilt_3d'
      ? -4 + sceneProgress * 8
      : 0;

  const sceneImage = activeScene.mediaUrl || project.heroImageUrl;
  const hasSolo = tracks.some((t) => t.solo);

  const toggleMute = (id: AudioTrack['id']) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, muted: !t.muted } : t))
    );
  };

  const toggleSolo = (id: AudioTrack['id']) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, solo: !t.solo } : t))
    );
  };

  const updateGain = (id: AudioTrack['id'], gainDb: number) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, gainDb } : t))
    );
  };

  const frameSizeClass =
    aspect === '9:16'
      ? 'w-[292px] aspect-[9/16]'
      : aspect === '1:1'
        ? 'w-[390px] aspect-square'
        : 'w-full max-w-[590px] aspect-video';

  const captionText = activeScript?.onScreenText || activeScene.badgeText || project.title;

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {project.voiceoverUrl && (
        <audio
          ref={audioRef}
          src={project.voiceoverUrl}
          preload="metadata"
          onLoadedMetadata={(e) => {
            const dur = e.currentTarget.duration;
            if (Number.isFinite(dur) && dur > 0) {
              setAudioDuration(Number(dur.toFixed(1)));
            }
          }}
          onEnded={() => setIsPlaying(false)}
        />
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Visual Preview Monitor */}
        <div className="studio-surface flex flex-col rounded-xl p-4 xl:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  isPlaying ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'
                }`}
              />
              <span className="font-mono text-xs font-semibold text-white">
                MONITOR STUDIO · {aspect}
              </span>
              <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] text-[#38BDF8]">
                7 Escenas · Minimalista 3D
              </span>
              {project.voiceoverUrl && (
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-[#10B981]">
                  Voz + Música + SFX
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {(['9:16', '1:1', '16:9'] as AspectFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setAspect(fmt)}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition ${
                    aspect === fmt
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#090B10] text-slate-400 hover:text-white'
                  }`}
                >
                  {fmt}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowSubtitles((s) => !s)}
                className={`ml-1 inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] transition ${
                  showSubtitles
                    ? 'border-[#38BDF8]/50 bg-sky-500/10 text-[#38BDF8]'
                    : 'border-white/[0.08] bg-[#090B10] text-slate-400'
                }`}
              >
                <Subtitles className="h-3.5 w-3.5" />
                CC
              </button>
            </div>
          </div>

          {/* Commercial Reel Preview Canvas */}
          <div className="flex min-h-[500px] flex-1 items-center justify-center rounded-xl border border-white/[0.06] bg-[#06080D] p-4">
            <div
              className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/15 shadow-2xl transition-colors duration-300 ${frameSizeClass}`}
              style={{
                background: isWhiteOutro
                  ? '#FFFFFF'
                  : isNight
                    ? 'radial-gradient(circle at 60% 42%, #1E293B 0%, #050811 72%)'
                    : 'linear-gradient(180deg, #F8FAFC 0%, #E0F2FE 52%, #BAE6FD 100%)',
              }}
            >
              {/* Mirrored blurred background for 9:16 fill when product photo is square */}
              {!isWhiteOutro && sceneImage && (
                <img
                  src={sceneImage}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover blur-2xl"
                  style={{ opacity: isNight ? 0.2 : 0.28 }}
                />
              )}

              {/* Scene 7: Clean Pure White Outro with Centered Brand Logo */}
              {isWhiteOutro ? (
                <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0284C7] font-mono text-2xl font-black tracking-tighter text-white shadow-xl shadow-sky-500/30">
                    DDR
                  </div>
                  <h3 className="mt-4 text-xl font-black tracking-tight text-slate-900">
                    DDR COMPUTACIÓN
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    Tecnología con Garantía Oficial
                  </p>
                  <div className="mt-5 rounded-full bg-slate-900 px-5 py-2 font-mono text-xs font-bold text-white shadow-md">
                    ddr.com.ar
                  </div>
                </div>
              ) : (
                <>
                  {/* Main Product Stage: Real I2V MP4 Clip OR Full-Bleed Photorealistic Studio Keyframe OR Macro Cutout */}
                  {activeScene.videoUrl ? (
                    <video
                      key={activeScene.videoUrl}
                      src={activeScene.videoUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                    />
                  ) : sceneImage ? (
                    <div
                      className={`pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden ${
                        activeScene.isFullBleedKeyframe ? '' : 'pt-16'
                      }`}
                    >
                      <img
                        src={sceneImage}
                        alt={project.title}
                        style={{
                          transform: `scale(${scale.toFixed(3)}) translateX(${translateX.toFixed(1)}px) rotate(${rotateDeg.toFixed(2)}deg)`,
                          transition: 'transform 120ms linear',
                          filter: activeScene.isFullBleedKeyframe
                            ? 'contrast(1.04) saturate(1.06)'
                            : isNight
                              ? 'brightness(0.88) contrast(1.18) drop-shadow(0 20px 34px rgba(0,0,0,0.9))'
                              : 'contrast(1.06) drop-shadow(0 22px 28px rgba(2,132,199,0.22))',
                        }}
                        className={
                          activeScene.isFullBleedKeyframe
                            ? 'h-full w-full object-cover'
                            : 'h-[64%] w-[86%] object-contain'
                        }
                      />
                    </div>
                  ) : null}

                  {/* Scene 6: Warm Golden Lens Flare Effect on Night Scene */}
                  {isNight && (
                    <div
                      className="pointer-events-none absolute inset-0 z-10"
                      style={{
                        background:
                          'radial-gradient(circle at 62% 46%, rgba(254,240,138,0.65) 0%, rgba(245,158,11,0.25) 18%, transparent 48%)',
                        opacity: 0.6 + Math.sin(sceneProgress * Math.PI) * 0.4,
                      }}
                    />
                  )}

                  {/* UPPER-THIRD SUBTITLES (Bold White + Thick Black Stroke + Yellow Technical Keywords) */}
                  {showSubtitles && (
                    <div className="relative z-20 px-4 pt-11">
                      <HighlightedReelCaption text={captionText} />
                    </div>
                  )}

                  {/* Scene 4: Picture-in-Picture (PiP) Zoom Box in Bottom-Right Corner */}
                  {isPipScene && sceneImage && (
                    <div className="absolute right-3 bottom-10 z-20 w-[108px] overflow-hidden rounded-xl border-2 border-white bg-slate-900 shadow-2xl">
                      <div className="relative aspect-square overflow-hidden">
                        <img
                          src={sceneImage}
                          alt="Zoom en vivo"
                          className="h-full w-full object-cover"
                          style={{
                            transform: `scale(${(1.75 + sceneProgress * 0.45).toFixed(2)})`,
                            transition: 'transform 120ms linear',
                          }}
                        />
                        <span className="absolute top-1 left-1 rounded bg-rose-600/90 px-1.5 py-0.5 font-mono text-[8px] font-bold text-white">
                          ● ZOOM
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Minimal Footer Safe-Zone Watermark */}
                  <div className="relative z-20 mt-auto flex items-center justify-between px-3.5 pb-2.5 font-mono text-[9px] font-bold">
                    <span className={isNight ? 'text-sky-300/80' : 'text-slate-700/75'}>
                      ddr.com.ar
                    </span>
                    <span className={isNight ? 'text-slate-300/75' : 'text-slate-600/75'}>
                      {formatTimecode(currentTime)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Transport & Scrubber */}
          <div className="mt-4 space-y-3 rounded-xl border border-white/[0.08] bg-[#090B10] p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white transition hover:bg-[#1D4ED8]"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4 translate-x-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    handleSeek(0);
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#11151F] text-slate-300 hover:text-white"
                  title="Reiniciar playhead"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <span className="ml-1 font-mono text-xs font-semibold text-[#38BDF8]">
                  {formatTimecode(currentTime)}
                </span>
                <span className="font-mono text-xs text-slate-500">
                  / {formatTimecode(effectiveDuration)}
                </span>
              </div>
              <span className="font-mono text-[11px] text-slate-400">
                Escena {activeScene.index}/{project.scenes.length}: {activeScene.title}
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={effectiveDuration}
              step={0.1}
              value={currentTime}
              onChange={(e) => handleSeek(Number(e.target.value))}
              className="w-full cursor-pointer accent-[#38BDF8]"
            />

            {/* Scene Blocks */}
            <div className="flex h-10 overflow-hidden rounded-lg border border-white/[0.08]">
              {project.scenes.map((scene) => {
                const widthPct = (scene.durationSec / project.durationSec) * 100;
                const isCurrent = activeScene.id === scene.id;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => handleSeek(scene.startSec)}
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: isCurrent
                        ? `${scene.accentColor}40`
                        : `${scene.accentColor}18`,
                    }}
                    className={`flex flex-col justify-center border-r border-white/[0.08] px-1.5 text-left transition last:border-r-0 ${
                      isCurrent ? 'ring-1 ring-inset ring-[#38BDF8]' : ''
                    }`}
                  >
                    <span className="truncate text-[9px] font-semibold text-white">
                      0{scene.index}
                    </span>
                    <span className="font-mono text-[8px] text-slate-300">
                      {scene.durationSec}s
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 6-Track Audio Mixer (A1-A6) */}
        <div className="studio-surface flex flex-col rounded-xl p-4 xl:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-[#38BDF8]" />
              <h3 className="text-sm font-semibold text-white">
                Mezclador 6-Tracks (A1–A6)
              </h3>
            </div>
            <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-[#10B981]">
              Master -14.1 LUFS
            </span>
          </div>

          <div className="flex-1 space-y-2.5">
            {tracks.map((track) => {
              const isAudible = !track.muted && (!hasSolo || track.solo);
              const isClipActive = track.clips.some(
                (c) => currentTime >= c.startSec && currentTime <= c.endSec
              );
              const meterPct =
                isAudible && isClipActive
                  ? Math.max(
                      12,
                      Math.min(
                        95,
                        Math.round(
                          ((track.gainDb + 30) / 30) * 85 +
                            (isPlaying ? (currentTime * 17) % 14 : 0)
                        )
                      )
                    )
                  : 4;

              return (
                <div
                  key={track.id}
                  className="rounded-lg border border-white/[0.08] bg-[#090B10] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded font-mono text-[11px] font-bold text-[#090B10]"
                        style={{ backgroundColor: track.color }}
                      >
                        {track.id}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-white">
                          {track.name}
                        </div>
                        <div className="truncate text-[10px] text-slate-400">
                          {track.role}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleMute(track.id)}
                        className={`flex h-6 w-6 items-center justify-center rounded border font-mono text-[10px] transition ${
                          track.muted
                            ? 'border-rose-500/50 bg-rose-500/20 text-rose-300'
                            : 'border-white/[0.08] bg-[#11151F] text-slate-400 hover:text-white'
                        }`}
                        title="Mute"
                      >
                        {track.muted ? (
                          <VolumeX className="h-3 w-3" />
                        ) : (
                          <Volume2 className="h-3 w-3" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSolo(track.id)}
                        className={`flex h-6 w-6 items-center justify-center rounded border font-mono text-[10px] font-semibold transition ${
                          track.solo
                            ? 'border-amber-400/60 bg-amber-400/20 text-amber-300'
                            : 'border-white/[0.08] bg-[#11151F] text-slate-400 hover:text-white'
                        }`}
                        title="Solo"
                      >
                        S
                      </button>
                    </div>
                  </div>

                  {/* Level meter + gain fader */}
                  <div className="mt-2.5 space-y-1.5">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#171C28]">
                      <div
                        className="h-full rounded-full transition-all duration-150"
                        style={{
                          width: `${meterPct}%`,
                          backgroundColor: isAudible ? track.color : '#334155',
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <input
                        type="range"
                        min={-30}
                        max={0}
                        step={0.5}
                        value={track.gainDb}
                        onChange={(e) =>
                          updateGain(track.id, Number(e.target.value))
                        }
                        className="h-1 flex-1 cursor-pointer accent-[#38BDF8]"
                      />
                      <span className="w-16 text-right font-mono text-[10px] text-slate-300">
                        {track.gainDb.toFixed(1)} dB
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
