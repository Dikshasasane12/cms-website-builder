import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import type { WebsiteComponent } from '../../../types/website.types';
import { resolveMediaUrl } from '../../../../../config/mediaUrl';

interface Props {
    component: WebsiteComponent;
    isPreview?: boolean;
}

type Track = { title?: string; src: string; image?: string };

const PATHS = {
    play: 'M8 5v14l11-7z',
    pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
    prev: 'M6 6h2v12H6zM9.5 12l8.5 6V6z',
    next: 'M16 6h2v12h-2zM6 18l8.5-6L6 6z',
    loop: 'M7 7h10v3l4-4-4-4v3H5v6h2zM17 17H7v-3l-4 4 4 4v-3h12v-6h-2z',
    vol: 'M3 9v6h4l5 5V4L7 9H3zM16.5 12A4.5 4.5 0 0014 8v8a4.5 4.5 0 002.5-4z',
    mute: 'M3 9v6h4l5 5V4L7 9H3zM15 9.4L16.4 8 19 10.6 21.6 8 23 9.4 20.4 12 23 14.6 21.6 16 19 13.4 16.4 16 15 14.6 17.6 12z',
};

function Icon({ d, size = 20 }: { d: string; size?: number }) {
    return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
            <path d={d} />
        </svg>
    );
}

function fmt(s: number) {
    if (!isFinite(s) || s < 0) return '0:00';
    const m = Math.floor(s / 60);
    const r = Math.floor(s % 60);
    return `${m}:${r < 10 ? '0' : ''}${r}`;
}

function getTracks(content: any): Track[] {
    const list: Track[] = Array.isArray(content.tracks)
        ? content.tracks.filter((t: Track) => t && t.src)
        : [];
    if (list.length) return list;
    if (content.src) return [{ title: content.title, src: content.src }];
    return [];
}

const ellipsis: CSSProperties = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };
const THUMBS = [
    'linear-gradient(135deg,#475569,#0f172a)',
    'linear-gradient(135deg,#a3a3a3,#525252)',
    'linear-gradient(135deg,#a16207,#451a03)',
    'linear-gradient(135deg,#65a30d,#14532d)',
    'linear-gradient(135deg,#0ea5e9,#1e3a8a)',
    'linear-gradient(135deg,#f472b6,#831843)',
];
const FOREST =
    'repeating-linear-gradient(90deg, rgba(0,0,0,.22) 0 7px, rgba(255,255,255,.05) 7px 16px), linear-gradient(90deg,#2f5d2a,#6a8f3a 45%,#264d26)';

const DESIGN_IDS = ['playlist', 'spa', 'bar', 'round', 'volume'];

function AudioRenderer({ component, isPreview }: Props) {
    const { content, style } = component;
    const tracks = getTracks(content);
    const rawDesign: string = content.design ?? 'spa';
    const design = DESIGN_IDS.includes(rawDesign) ? rawDesign : 'bar';
    const bg: string = style.bgColor ?? (design === 'playlist' ? '#1a1d23' : '#ffffff');
    const text: string = style.textColor ?? (design === 'bar' || design === 'round' ? '#111827' : '#ffffff');
    const cover: string = content.cover ?? '';
    const radius: number = style.borderRadius ?? 14;
    const show = (key: string) => content[key] !== false;

    const audioRef = useRef<HTMLAudioElement>(null);
    const firstRender = useRef(true);
    const [index, setIndex] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [time, setTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [muted, setMuted] = useState(!!content.muted);
    const [loop, setLoop] = useState(!!content.loop);

    const safeIndex = Math.min(index, Math.max(tracks.length - 1, 0));
    const track = tracks[safeIndex];

    useEffect(() => setMuted(!!content.muted), [content.muted]);
    useEffect(() => setLoop(!!content.loop), [content.loop]);

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }
        if (playing) audioRef.current?.play().catch(() => { });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [safeIndex]);

    useEffect(() => {
        if (!isPreview || !content.autoplay) return;
        const a = audioRef.current;
        if (!a) return;
        const events = ['pointerdown', 'keydown'];
        const cleanup = () => events.forEach((e) => document.removeEventListener(e, kick));
        function kick() {
            a!.play().then(() => setPlaying(true)).catch(() => { });
            cleanup();
        }
        a.play()
            .then(() => setPlaying(true))
            .catch(() => events.forEach((e) => document.addEventListener(e, kick)));
        return cleanup;
    }, [isPreview, content.autoplay, track?.src]);

    const toggle = () => {
        const a = audioRef.current;
        if (!a) return;
        if (a.paused) a.play().then(() => setPlaying(true)).catch(() => { });
        else {
            a.pause();
            setPlaying(false);
        }
    };

    const go = (delta: number) => {
        if (tracks.length < 2) return;
        setIndex((safeIndex + delta + tracks.length) % tracks.length);
    };

    const pick = (i: number) => {
        setIndex(i);
        setPlaying(true);
    };

    const onEnded = () => {
        if (tracks.length > 1 && (safeIndex < tracks.length - 1 || loop)) go(1);
        else setPlaying(false);
    };

    // "solid" (default) = the 3D offset shadow from the Elfsight templates.
    const shadowFor = (defaultColor: string) => {
        const s = style.boxShadow;
        if (s === 'none') return 'none';
        if (s === 'sm') return '0 1px 3px rgba(0,0,0,.2)';
        if (s === 'md') return '0 4px 10px rgba(0,0,0,.2)';
        if (s === 'lg') return '0 10px 24px rgba(0,0,0,.25)';
        return `7px 7px 0 0 ${style.shadowColor || defaultColor}`;
    };

    const bare = design === 'playlist' || design === 'round' || design === 'volume';
    const borderCss =
        (style.borderWidth ?? 0) > 0 ? `${style.borderWidth}px solid ${style.borderColor ?? '#d1d5db'}` : 'none';

    const shell: CSSProperties = {
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        position: 'relative',
        overflow: bare ? 'visible' : 'hidden',
        background: bare || design === 'spa' ? 'transparent' : bg,
        color: text,
        borderRadius: bare ? 0 : radius,
        border: bare ? 'none' : borderCss,
        opacity: (style.opacity ?? 100) / 100,
        boxShadow: bare ? 'none' : shadowFor(design === 'spa' ? '#2f3a40' : '#c9ced6'),
        pointerEvents: isPreview ? 'auto' : 'none',
        fontFamily: 'inherit',
    };

    if (!track) {
        return (
            <div
                style={{
                    width: '100%', height: '100%', boxSizing: 'border-box', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', textAlign: 'center', padding: 8, fontSize: 12, color: '#374151',
                    background: '#f3f4f6', border: '1px dashed #9ca3af', borderRadius: 12,
                }}
            >
                Add an audio link in the properties panel
            </div>
        );
    }

    const btn = (size = 36, color = text, active = true): CSSProperties => ({
        background: 'transparent',
        border: 'none',
        color,
        opacity: active ? 1 : 0.55,
        cursor: 'pointer',
        padding: 0,
        margin: 0,
        width: size,
        height: size,
        minWidth: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: 'none',
    });

    const title = track.title || `Track ${safeIndex + 1}`;
    const many = tracks.length > 1;

    const prevBtn = show('showPrevNext') && many && (
        <button type="button" style={btn(34)} onClick={() => go(-1)} aria-label="Previous"><Icon d={PATHS.prev} size={24} /></button>
    );
    const nextBtn = show('showPrevNext') && many && (
        <button type="button" style={btn(34)} onClick={() => go(1)} aria-label="Next"><Icon d={PATHS.next} size={24} /></button>
    );
    const playBtn = (size = 44, color = text) => (
        <button type="button" style={btn(size, color)} onClick={toggle} aria-label="Play or pause">
            <Icon d={playing ? PATHS.pause : PATHS.play} size={Math.round(size * 0.78)} />
        </button>
    );
    const loopBtn = show('showLoop') && (
        <button type="button" style={btn(30, text, loop)} onClick={() => setLoop(!loop)} aria-label="Loop"><Icon d={PATHS.loop} size={19} /></button>
    );
    const muteBtn = (color = text, size = 32, iconSize = 20) =>
        show('showMute') && (
            <button type="button" style={btn(size, color, true)} onClick={() => setMuted(!muted)} aria-label="Mute">
                <Icon d={muted ? PATHS.mute : PATHS.vol} size={iconSize} />
            </button>
        );

    const circle = (bgColor: string, shadowColor: string, color: string, children: ReactNode) => (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div
                onClick={() => (design === 'volume' ? setMuted(!muted) : toggle())}
                style={{
                    height: '100%', aspectRatio: '1 / 1', borderRadius: '50%', background: bgColor, color,
                    boxShadow: shadowFor(shadowColor), display: 'flex', alignItems: 'center',
                    justifyContent: 'center', cursor: 'pointer', boxSizing: 'border-box',
                    border: borderCss,
                }}
            >
                {children}
            </div>
        </div>
    );

    let body: ReactNode;

    if (design === 'playlist') {
        // Nature Sounds: dark list panel + separate forest control bar
        body = (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: '100%', paddingRight: 8, paddingBottom: 8, boxSizing: 'border-box' }}>
                <div
                    style={{
                        flex: 1, minHeight: 0, overflowY: 'auto', boxSizing: 'border-box', padding: '12px 14px',
                        background: bg, color: text, borderRadius: radius, boxShadow: shadowFor('#0b0c0f'),
                        border: borderCss,
                    }}
                >
                    {tracks.map((t, i) => {
                        const on = i === safeIndex;
                        return (
                            <div
                                key={i}
                                onClick={() => pick(i)}
                                style={{ display: 'flex', alignItems: 'stretch', gap: 14, marginBottom: i < tracks.length - 1 ? 14 : 0, cursor: 'pointer', opacity: on ? 1 : 0.85 }}
                            >
                                <div
                                    style={{
                                        width: 48, height: 48, borderRadius: 6, flexShrink: 0,
                                        background: t.image ? `url("${resolveMediaUrl(t.image)}") center / cover no-repeat` : THUMBS[i % THUMBS.length],
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
                                    }}
                                >
                                    {on && playing && <Icon d={PATHS.vol} size={18} />}
                                </div>
                                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                    <div style={{ fontSize: 15, fontWeight: 700, ...ellipsis }}>{t.title || `Track ${i + 1}`}</div>
                                    <div style={{ fontSize: 13, textAlign: 'right', color: '#c4c8cf' }}>
                                        {on ? `${fmt(time)} / ${fmt(duration)}` : ''}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div
                    style={{
                        flex: 'none', height: 58, boxSizing: 'border-box', padding: '0 18px', color: '#fff',
                        borderRadius: radius, boxShadow: shadowFor('#1c3a1c'),
                        background: cover ? `linear-gradient(rgba(0,0,0,.25),rgba(0,0,0,.25)), url("${resolveMediaUrl(cover)}") center / cover no-repeat` : FOREST,
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        {prevBtn && <button type="button" style={btn(34, '#fff')} onClick={() => go(-1)}><Icon d={PATHS.prev} size={24} /></button>}
                        {playBtn(46, '#fff')}
                        {nextBtn && <button type="button" style={btn(34, '#fff')} onClick={() => go(1)}><Icon d={PATHS.next} size={24} /></button>}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {muteBtn('#fff')}
                        {show('showLoop') && (
                            <button type="button" style={btn(30, '#fff', loop)} onClick={() => setLoop(!loop)}><Icon d={PATHS.loop} size={19} /></button>
                        )}
                    </div>
                </div>
            </div>
        );
    } else if (design === 'spa') {
        // Spa Music: landscape + play + speaker
        body = (
            <div
                style={{
                    position: 'relative', height: '100%',
                    background: cover ? `url("${resolveMediaUrl(cover)}") center / cover no-repeat` : 'transparent',
                }}
            >
                {!cover && (
                    <>
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom,#b7c7d2 0%,#dbe4e8 40%,#5d7686 40%,#3d5866 62%,#2c4650 100%)' }} />
                        <div style={{ position: 'absolute', left: 0, right: 0, top: '6%', height: '36%', background: '#6f8795', clipPath: 'polygon(0 100%,0 55%,14% 20%,30% 60%,48% 40%,70% 5%,100% 55%,100% 100%)' }} />
                        <div style={{ position: 'absolute', left: '44%', top: '48%', width: '3%', height: '16%', background: '#1f2f38', borderRadius: 4 }} />
                    </>
                )}
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.12)' }} />
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '18%' }}>
                    {playBtn(52, '#ffffff')}
                    {muteBtn('#ffffff', 40, 28)}
                </div>
            </div>
        );
    } else if (design === 'round') {
        body = circle(bg, '#cfd3d9', text, <Icon d={playing ? PATHS.pause : PATHS.play} size={26} />);
    } else if (design === 'volume') {
        body = circle(bg, '#000000', text, <Icon d={muted ? PATHS.mute : PATHS.vol} size={24} />);
    } else {
        // Player Bar: white bar with prev / play / next and speaker
        body = (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '100%', padding: '0 24px', boxSizing: 'border-box' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {prevBtn}{playBtn(46)}{nextBtn}
                </div>
                {muteBtn(text, 32, 20)}
            </div>
        );
    }

    const player = (
        <div style={shell}>
            <audio
                ref={audioRef}
                src={resolveMediaUrl(track.src)}
                loop={tracks.length === 1 && loop}
                muted={muted}
                onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                onEnded={onEnded}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                style={{ display: 'none' }}
            />
            {body}
        </div>
    );

    // Background-music mode: pinned to a corner in Preview / live site.
    if (isPreview && content.floating) {
        const side = content.floatPosition === 'bottom-left' ? { left: 20 } : { right: 28 };
        const size: CSSProperties =
            design === 'playlist' ? { width: 'min(320px, 90vw)', height: 300 }
                : design === 'spa' ? { width: 'min(300px, 90vw)', height: 130 }
                    : design === 'round' || design === 'volume' ? { width: 64, height: 64 }
                        : { width: 'min(320px, 90vw)', height: 66 };
        return (
            <div style={{ position: 'fixed', bottom: 28, zIndex: 9999, ...size, ...side }}>
                {player}
            </div>
        );
    }

    return player;
}

export default AudioRenderer;