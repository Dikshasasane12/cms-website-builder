import type { WebsiteComponent } from '../../../types/website.types';
import { resolveMediaUrl } from '../../../../../config/mediaUrl';

interface Props {
    component: WebsiteComponent;
    isPreview?: boolean;
}

// Turns a YouTube / Vimeo page link into an embeddable link.
function toEmbedUrl(url: string): string | null {
    const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/);
    if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
    const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
    return null;
}

function VideoRenderer({ component, isPreview }: Props) {
    const { content, style } = component;
    const src: string = content.src ?? '';

    const box = {
        width: '100%',
        height: '100%',
        borderRadius: style.borderRadius ?? 0,
        border: `${style.borderWidth ?? 0}px solid ${style.borderColor ?? '#d1d5db'}`,
        boxShadow:
            style.boxShadow === 'sm' ? '0 1px 3px rgba(0,0,0,.2)'
                : style.boxShadow === 'md' ? '0 4px 10px rgba(0,0,0,.2)'
                    : style.boxShadow === 'lg' ? '0 10px 24px rgba(0,0,0,.25)'
                        : 'none',
        opacity: (style.opacity ?? 100) / 100,
        overflow: 'hidden',
        boxSizing: 'border-box' as const,
        background: '#000',
    };

    if (!src) {
        return (
            <div style={{ ...box, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: 13 }}>
                Add a video in the properties panel
            </div>
        );
    }

    const embed = toEmbedUrl(src);

    if (embed) {
        const params = new URLSearchParams();
        if (isPreview && content.autoplay) params.set('autoplay', '1');
        if (content.muted || (isPreview && content.autoplay)) params.set('mute', '1');
        if (content.loop) params.set('loop', '1');
        if (content.controls === false) params.set('controls', '0');
        const query = params.toString();

        return (
            <div style={box}>
                <iframe
                    src={query ? `${embed}?${query}` : embed}
                    title="Video"
                    style={{ width: '100%', height: '100%', border: 0, pointerEvents: isPreview ? 'auto' : 'none' }}
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                />
            </div>
        );
    }

    return (
        <div style={box}>
            <video
                src={resolveMediaUrl(src)}
                poster={content.poster ? resolveMediaUrl(content.poster) : undefined}
                controls={content.controls !== false}
                autoPlay={isPreview && !!content.autoplay}
                loop={!!content.loop}
                muted={!!content.muted || (isPreview && !!content.autoplay)}
                playsInline
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit: style.objectFit ?? 'cover',
                    display: 'block',
                    pointerEvents: isPreview ? 'auto' : 'none',
                }}
            />
        </div>
    );
}

export default VideoRenderer;