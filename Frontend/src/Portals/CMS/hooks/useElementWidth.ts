import { useLayoutEffect, useState, type RefObject } from 'react';

// Returns the live width (px) of an element and updates it whenever the
// element is resized (window resize, device rotation, preview device switch).
export function useElementWidth(ref: RefObject<HTMLElement | null>): number {
    const [width, setWidth] = useState<number>(() =>
        typeof window !== 'undefined' ? window.innerWidth : 1200
    );

    useLayoutEffect(() => {
        const element = ref.current;
        if (!element) return;

        const update = () => setWidth(element.getBoundingClientRect().width);
        update();

        if (typeof ResizeObserver === 'undefined') {
            window.addEventListener('resize', update);
            return () => window.removeEventListener('resize', update);
        }

        const observer = new ResizeObserver(update);
        observer.observe(element);
        return () => observer.disconnect();
    }, [ref]);

    return width;
}

// Live width (px) of the browser window. Used by the public site to pick the
// phone layout (hamburger menu etc.) before anything else has been measured.
export function useWindowWidth(): number {
    const [width, setWidth] = useState<number>(() =>
        typeof window !== 'undefined' ? window.innerWidth : 1200
    );

    useLayoutEffect(() => {
        const update = () => setWidth(window.innerWidth);
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);

    return width;
}