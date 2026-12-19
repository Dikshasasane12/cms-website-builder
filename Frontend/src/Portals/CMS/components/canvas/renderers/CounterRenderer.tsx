{/*import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { WebsiteComponent } from '../../../types/website.types';
import { getBoxShadow } from '../../../utils/effects';

interface Props {
    component: WebsiteComponent;
    isPreview?: boolean;
}

type Item = { id: string; value: number; prefix?: string; suffix?: string; label?: string };

// Counts from 0 to `target` once `active` becomes true. If `animate` is false it just shows the target.
function useCountUp(target: number, duration: number, active: boolean, animate: boolean) {
    const [val, setVal] = useState(animate ? 0 : target);

    useEffect(() => {
        if (!animate) {
            setVal(target);
            return;
        }
        if (!active) {
            setVal(0);
            return;
        }
        let raf = 0;
        const start = performance.now();
        const tick = (now: number) => {
            const p = Math.min((now - start) / Math.max(duration, 1), 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(target * eased);
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [target, duration, active, animate]);

    return val;
}

function CounterCell({
    item, duration, active, animate, decimals, separator, style,
}: {
    item: Item; duration: number; active: boolean; animate: boolean;
    decimals: number; separator: boolean; style: Record<string, any>;
}) {
    const val = useCountUp(Number(item.value) || 0, duration, active, animate);
    const shown = separator
        ? val.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
        : val.toFixed(decimals);

    const cards = style.cards !== false;
    const align = style.textAlign ?? 'center';
    const box: CSSProperties = {
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center',
        textAlign: align,
        padding: style.padding ?? 20,
        gap: 6,
        background: cards ? style.backgroundColor : 'transparent',
        border: cards ? `${style.borderWidth ?? 1}px solid ${style.borderColor ?? '#e5e7eb'}` : 'none',
        borderRadius: cards ? style.borderRadius ?? 12 : 0,
        boxShadow: cards ? getBoxShadow(style.boxShadow) : 'none',
    };

    return (
        <div style={box}>
            <div
                style={{
                    fontSize: style.numberSize ?? 40, fontWeight: 700, lineHeight: 1.1,
                    color: style.numberColor, fontVariantNumeric: 'tabular-nums',
                }}
            >
                {item.prefix}{shown}{item.suffix}
            </div>
            {item.label && (
                <div style={{ fontSize: style.labelSize ?? 14, color: style.labelColor, lineHeight: 1.4 }}>
                    {item.label}
                </div>
            )}
        </div>
    );
}

function CounterRenderer({ component, isPreview }: Props) {
    const { content, style } = component;
    const items: Item[] = content.items ?? [];
    const columns = Math.max(1, Number(style.columns) || items.length || 1);
    const rootRef = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState(false);

    // Count-up only runs in Preview / live site. The editor shows final numbers.
    const animate = !!isPreview && content.animate !== false;

    useEffect(() => {
        if (!animate) return;
        const el = rootRef.current;
        if (!el || typeof IntersectionObserver === 'undefined') {
            setActive(true);
            return;
        }
        const io = new IntersectionObserver(
            (entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    setActive(true);
                    io.disconnect();
                }
            },
            { threshold: 0.3 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, [animate]);

    return (
        <div
            ref={rootRef}
            style={{
                width: '100%', height: '100%', boxSizing: 'border-box', overflow: 'auto',
                display: 'grid',
                gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                gridAutoRows: '1fr',
                gap: style.gap ?? 16,
                opacity: (style.opacity ?? 100) / 100,
            }}
        >
            {items.map((item) => (
                <CounterCell
                    key={item.id}
                    item={item}
                    duration={Number(content.duration) || 2000}
                    active={active}
                    animate={animate}
                    decimals={Math.max(0, Number(content.decimals) || 0)}
                    separator={content.separator !== false}
                    style={style}
                />
            ))}
        </div>
    );
}

export default CounterRenderer;
*/}
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { WebsiteComponent } from '../../../types/website.types';
import { getBoxShadow } from '../../../utils/effects';

interface Props {
    component: WebsiteComponent;
    isPreview?: boolean;
}

type Item = { id: string; value: number; prefix?: string; suffix?: string; label?: string };

// Counts from 0 to `target` once `active` becomes true. If `animate` is false it just shows the target.
function useCountUp(target: number, duration: number, active: boolean, animate: boolean) {
    const [val, setVal] = useState(animate ? 0 : target);

    useEffect(() => {
        if (!animate) {
            setVal(target);
            return;
        }
        if (!active) {
            setVal(0);
            return;
        }
        let raf = 0;
        const start = performance.now();
        const tick = (now: number) => {
            const p = Math.min((now - start) / Math.max(duration, 1), 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(target * eased);
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [target, duration, active, animate]);

    return val;
}

function CounterCell({
    item, duration, active, animate, decimals, separator, style, compact,
}: {
    item: Item; duration: number; active: boolean; animate: boolean;
    decimals: number; separator: boolean; style: Record<string, any>; compact: boolean;
}) {
    const val = useCountUp(Number(item.value) || 0, duration, active, animate);
    const shown = separator
        ? val.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
        : val.toFixed(decimals);

    const cards = style.cards !== false;
    const align = style.textAlign ?? 'center';
    const padding = compact ? Math.min(style.padding ?? 20, 14) : style.padding ?? 20;
    const numberSize = compact ? Math.min(style.numberSize ?? 40, 32) : style.numberSize ?? 40;

    const box: CSSProperties = {
        boxSizing: 'border-box',
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center',
        textAlign: align,
        padding,
        gap: 6,
        background: cards ? style.backgroundColor : 'transparent',
        border: cards ? `${style.borderWidth ?? 1}px solid ${style.borderColor ?? '#e5e7eb'}` : 'none',
        borderRadius: cards ? style.borderRadius ?? 12 : 0,
        boxShadow: cards ? getBoxShadow(style.boxShadow) : 'none',
    };

    return (
        <div style={box}>
            <div
                style={{
                    fontSize: numberSize, fontWeight: 700, lineHeight: 1.1,
                    color: style.numberColor, fontVariantNumeric: 'tabular-nums',
                    maxWidth: '100%', overflowWrap: 'anywhere',
                }}
            >
                {item.prefix}{shown}{item.suffix}
            </div>
            {item.label && (
                <div style={{ fontSize: style.labelSize ?? 14, color: style.labelColor, lineHeight: 1.4 }}>
                    {item.label}
                </div>
            )}
        </div>
    );
}

function CounterRenderer({ component, isPreview }: Props) {
    const { content, style } = component;
    const items: Item[] = content.items ?? [];
    const rootRef = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState(false);
    const [width, setWidth] = useState(0);

    // Count-up only runs in Preview / live site. The editor shows final numbers.
    const animate = !!isPreview && content.animate !== false;

    // On a narrow screen (Preview / live site only) use fewer columns so nothing is squeezed.
    const wanted = Math.max(1, Number(style.columns) || items.length || 1);
    const narrow = !!isPreview && width > 0 && width < 640;
    const columns = narrow ? Math.min(wanted, width < 300 ? 1 : 2) : wanted;

    useEffect(() => {
        const el = rootRef.current;
        if (!el || typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver((entries) => setWidth(entries[0].contentRect.width));
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!animate) return;
        const el = rootRef.current;
        if (!el || typeof IntersectionObserver === 'undefined') {
            setActive(true);
            return;
        }
        const io = new IntersectionObserver(
            (entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    setActive(true);
                    io.disconnect();
                }
            },
            { threshold: 0.3 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, [animate]);

    return (
        <div
            ref={rootRef}
            style={{
                width: '100%', height: '100%', boxSizing: 'border-box', overflow: narrow ? 'visible' : 'auto',
                display: 'grid',
                gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                gridAutoRows: '1fr',
                gap: style.gap ?? 16,
                opacity: (style.opacity ?? 100) / 100,
            }}
        >
            {items.map((item) => (
                <CounterCell
                    key={item.id}
                    item={item}
                    duration={Number(content.duration) || 2000}
                    active={active}
                    animate={animate}
                    decimals={Math.max(0, Number(content.decimals) || 0)}
                    separator={content.separator !== false}
                    style={style}
                    compact={narrow}
                />
            ))}
        </div>
    );
}

export default CounterRenderer;