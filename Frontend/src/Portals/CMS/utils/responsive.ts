{/*}
import type { WebsiteComponent } from '../types/website.types';

// Every section is designed on a canvas that is always DESIGN_WIDTH px wide
// (xPercent / widthPercent are % of this width, canvasHeight is in px).
export const DESIGN_WIDTH = 1200;

// Below this container width the page is re-flowed into one column instead of
// being scaled down (scaled-down text would be unreadable on a phone).
export const STACK_BELOW = 900;

export const STACK_SIDE_PADDING = 16;
export const STACK_GAP = 16;

// These grow with their content when the column gets narrow (text wraps onto
// more lines, forms get taller), everything else keeps its aspect ratio.
const AUTO_HEIGHT_TYPES = new Set(['Text', 'Form', 'Card', 'CardGrid', 'IconLabel']);

type Box = { x: number; y: number; w: number; h: number };

export type StackItem = {
    component: WebsiteComponent;
    width: number | '100%';
    height: number | 'auto';
    minHeight?: number;
    align: 'flex-start' | 'center' | 'flex-end' | 'stretch';
};

export type StackUnit = {
    // A component that sits behind others (e.g. an image or container with text
    // on top of it). It is stretched over the whole group instead of being a
    // row of its own.
    background: StackItem | null;
    items: StackItem[];
    // Components that were side by side in the design (e.g. three cards). They
    // stay side by side while they fit and wrap onto the next line when not.
    sideBySide?: boolean;
};

function boxOf(component: WebsiteComponent, canvasHeight: number): Box {
    const s = component.style;
    return {
        x: ((s.xPercent ?? 0) / 100) * DESIGN_WIDTH,
        y: ((s.yPercent ?? 0) / 100) * canvasHeight,
        w: ((s.widthPercent ?? 20) / 100) * DESIGN_WIDTH,
        h: ((s.heightPercent ?? 10) / 100) * canvasHeight,
    };
}

function overlapArea(a: Box, b: Box): number {
    const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
    const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    return w > 0 && h > 0 ? w * h : 0;
}

// "inner" is mostly inside "outer" and outer is clearly the bigger of the two.
function isInside(inner: Box, outer: Box): boolean {
    const innerArea = inner.w * inner.h;
    const outerArea = outer.w * outer.h;
    if (innerArea <= 0 || outerArea < innerArea * 1.2) return false;
    return overlapArea(inner, outer) / innerArea >= 0.8;
}

const byPosition = (a: { box: Box }, b: { box: Box }) =>
    a.box.y - b.box.y || a.box.x - b.box.x;

function toStackItem(
    component: WebsiteComponent,
    box: Box,
    available: number
): StackItem {
    const shownWidth = Math.min(box.w, available);
    const k = box.w > 0 ? shownWidth / box.w : 1;
    const auto = AUTO_HEIGHT_TYPES.has(component.type);
    const scaledHeight = box.h * k;

    const centerX = (box.x + box.w / 2) / DESIGN_WIDTH;
    const stretch = shownWidth >= available * 0.9;

    return {
        component: shrinkText(component),
        width: stretch ? '100%' : shownWidth,
        height: auto ? 'auto' : Math.max(scaledHeight, Math.min(box.h, 160)),
        minHeight: auto ? Math.min(scaledHeight, box.h) : undefined,
        align: stretch
            ? 'stretch'
            : centerX < 0.4
                ? 'flex-start'
                : centerX > 0.6
                    ? 'flex-end'
                    : 'center',
    };
}

// Big headings (e.g. 48px) would wrap into 6 lines on a phone, so large text
// is scaled down a bit. Normal body text is left alone.
function shrinkText(component: WebsiteComponent): WebsiteComponent {
    if (component.type !== 'Text') return component;
    const size = parseFloat(String(component.style.fontSize ?? ''));
    if (!Number.isFinite(size) || size <= 24) return component;
    return {
        ...component,
        style: { ...component.style, fontSize: Math.max(24, Math.round(size * 0.6)) },
    };
}

// Turns one section's absolutely-positioned children into a top-to-bottom
// list of rows for narrow screens.
export function planStack(
    children: WebsiteComponent[],
    canvasHeight: number,
    available: number
): StackUnit[] {
    const entries = children.map((component) => ({
        component,
        box: boxOf(component, canvasHeight),
    }));

    // For each component, the smallest other component that sits behind it.
    const parentOf = new Map<string, string>();
    entries.forEach((inner) => {
        let best: (typeof entries)[number] | null = null;
        entries.forEach((outer) => {
            if (outer === inner || !isInside(inner.box, outer.box)) return;
            if (!best || outer.box.w * outer.box.h < best.box.w * best.box.h) best = outer;
        });
        if (best) parentOf.set(inner.component.id, (best as (typeof entries)[number]).component.id);
    });

    // A component that is itself on top of something stays a plain row of its
    // parent; only top-level components start a unit.
    const topLevel = entries.filter((e) => !parentOf.has(e.component.id)).sort(byPosition);

    type Entry = (typeof entries)[number];
    const hasChildren = (e: Entry) =>
        entries.some((o) => parentOf.get(o.component.id) === e.component.id);

    // Plain components that share (most of) the same vertical band form one
    // side-by-side row; everything else is a row of its own.
    const rows: { members: Entry[]; top: number; bottom: number }[] = [];
    topLevel.forEach((entry) => {
        const last = rows[rows.length - 1];
        const bottom = entry.box.y + entry.box.h;
        if (last && !hasChildren(entry) && !last.members.some(hasChildren)) {
            const overlap = Math.min(last.bottom, bottom) - Math.max(last.top, entry.box.y);
            if (overlap >= 0.5 * Math.min(last.bottom - last.top, entry.box.h)) {
                last.members.push(entry);
                last.top = Math.min(last.top, entry.box.y);
                last.bottom = Math.max(last.bottom, bottom);
                return;
            }
        }
        rows.push({ members: [entry], top: entry.box.y, bottom });
    });

    const COLUMN_BUCKET = 60; // px; items this close in x count as the same column

    return rows.map((row): StackUnit => {
        if (row.members.length > 1) {
            const members = [...row.members].sort(
                (a, b) =>
                    Math.round(a.box.x / COLUMN_BUCKET) - Math.round(b.box.x / COLUMN_BUCKET) ||
                    a.box.y - b.box.y
            );
            return {
                background: null,
                sideBySide: true,
                items: members.map((m) => toStackItem(m.component, m.box, available)),
            };
        }

        const entry = row.members[0];
        const inside = entries
            .filter((e) => parentOf.get(e.component.id) === entry.component.id)
            .sort(byPosition);

        if (inside.length === 0) {
            return {
                background: null,
                items: [toStackItem(entry.component, entry.box, available)],
            };
        }

        const innerWidth = Math.max(available - STACK_SIDE_PADDING * 2, 120);
        return {
            background: toStackItem(entry.component, entry.box, available),
            items: inside.map((e) => toStackItem(e.component, e.box, innerWidth)),
        };
    });
}
    */}
{/*}
import type { WebsiteComponent } from '../types/website.types';

// Every section is designed on a canvas that is always DESIGN_WIDTH px wide
// (xPercent / widthPercent are % of this width, canvasHeight is in px).
export const DESIGN_WIDTH = 1200;

// Below this container width the page is re-flowed into one column instead of
// being scaled down (scaled-down text would be unreadable on a phone).
export const STACK_BELOW = 900;

export const STACK_SIDE_PADDING = 16;
export const STACK_GAP = 16;

// These grow with their content when the column gets narrow (text wraps onto
// more lines, forms get taller), everything else keeps its aspect ratio.
const AUTO_HEIGHT_TYPES = new Set([
    'Text', 'Form', 'Card', 'CardGrid', 'IconLabel', 'Counter', 'Faq',
]);

// These fill the full column width on narrow screens so they all line up on
// one edge instead of zig-zagging left/right like on the desktop canvas.
const FILL_WIDTH_TYPES = new Set([
    'Text', 'Form', 'Card', 'CardGrid', 'IconLabel', 'Counter', 'Faq',
]);

type Box = { x: number; y: number; w: number; h: number };

export type StackItem = {
    component: WebsiteComponent;
    width: number | '100%';
    height: number | 'auto';
    minHeight?: number;
    align: 'flex-start' | 'center' | 'flex-end' | 'stretch';
};

export type StackUnit = {
    // A component that sits behind others (e.g. an image or container with text
    // on top of it). It is stretched over the whole group instead of being a
    // row of its own.
    background: StackItem | null;
    items: StackItem[];
    // Components that were side by side in the design (e.g. three cards). They
    // stay side by side while they fit and wrap onto the next line when not.
    sideBySide?: boolean;
};

function boxOf(component: WebsiteComponent, canvasHeight: number): Box {
    const s = component.style;
    return {
        x: ((s.xPercent ?? 0) / 100) * DESIGN_WIDTH,
        y: ((s.yPercent ?? 0) / 100) * canvasHeight,
        w: ((s.widthPercent ?? 20) / 100) * DESIGN_WIDTH,
        h: ((s.heightPercent ?? 10) / 100) * canvasHeight,
    };
}

function overlapArea(a: Box, b: Box): number {
    const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
    const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    return w > 0 && h > 0 ? w * h : 0;
}

// "inner" is mostly inside "outer" and outer is clearly the bigger of the two.
function isInside(inner: Box, outer: Box): boolean {
    const innerArea = inner.w * inner.h;
    const outerArea = outer.w * outer.h;
    if (innerArea <= 0 || outerArea < innerArea * 1.2) return false;
    return overlapArea(inner, outer) / innerArea >= 0.8;
}

const byPosition = (a: { box: Box }, b: { box: Box }) =>
    a.box.y - b.box.y || a.box.x - b.box.x;

// A Text box with no background color is just words on the page, so on a narrow
// screen it should be only as tall as its words (no leftover design height).
function hugsContent(component: WebsiteComponent): boolean {
    if (component.type !== 'Text') return false;
    const bg = String(component.style.backgroundColor ?? 'transparent').trim().toLowerCase();
    return bg === '' || bg === 'transparent';
}

function toStackItem(
    component: WebsiteComponent,
    box: Box,
    available: number,
    inRow = false
): StackItem {
    const shownWidth = Math.min(box.w, available);
    const k = box.w > 0 ? shownWidth / box.w : 1;
    const auto = AUTO_HEIGHT_TYPES.has(component.type);
    const scaledHeight = box.h * k;

    const centerX = (box.x + box.w / 2) / DESIGN_WIDTH;
    const fill = !inRow && FILL_WIDTH_TYPES.has(component.type);
    const stretch = fill || shownWidth >= available * 0.9;

    let align: StackItem['align'];
    if (stretch) align = 'stretch';
    else if (!inRow) align = 'center'; // single items: always centered, no zig-zag
    else align = centerX < 0.4 ? 'flex-start' : centerX > 0.6 ? 'flex-end' : 'center';

    return {
        component: shrinkText(component),
        width: stretch ? '100%' : shownWidth,
        height: auto ? 'auto' : Math.max(scaledHeight, Math.min(box.h, 160)),
        minHeight:
            auto && !hugsContent(component) ? Math.min(scaledHeight, box.h) : undefined,
        align,
    };
}

// Big headings (e.g. 48px) would wrap into 6 lines on a phone, so large text
// is scaled down a bit. Normal body text is left alone.
function shrinkText(component: WebsiteComponent): WebsiteComponent {
    if (component.type !== 'Text') return component;
    const size = parseFloat(String(component.style.fontSize ?? ''));
    if (!Number.isFinite(size) || size <= 24) return component;
    return {
        ...component,
        style: { ...component.style, fontSize: Math.max(24, Math.round(size * 0.6)) },
    };
}

// Turns one section's absolutely-positioned children into a top-to-bottom
// list of rows for narrow screens.
export function planStack(
    children: WebsiteComponent[],
    canvasHeight: number,
    available: number
): StackUnit[] {
    const entries = children.map((component) => ({
        component,
        box: boxOf(component, canvasHeight),
    }));

    // For each component, the smallest other component that sits behind it.
    const parentOf = new Map<string, string>();
    entries.forEach((inner) => {
        let best: (typeof entries)[number] | null = null;
        entries.forEach((outer) => {
            if (outer === inner || !isInside(inner.box, outer.box)) return;
            if (!best || outer.box.w * outer.box.h < best.box.w * best.box.h) best = outer;
        });
        if (best) parentOf.set(inner.component.id, (best as (typeof entries)[number]).component.id);
    });

    // A component that is itself on top of something stays a plain row of its
    // parent; only top-level components start a unit.
    const topLevel = entries.filter((e) => !parentOf.has(e.component.id)).sort(byPosition);

    type Entry = (typeof entries)[number];
    const hasChildren = (e: Entry) =>
        entries.some((o) => parentOf.get(o.component.id) === e.component.id);

    // Plain components that share (most of) the same vertical band form one
    // side-by-side row; everything else is a row of its own.
    const rows: { members: Entry[]; top: number; bottom: number }[] = [];
    topLevel.forEach((entry) => {
        const last = rows[rows.length - 1];
        const bottom = entry.box.y + entry.box.h;
        if (last && !hasChildren(entry) && !last.members.some(hasChildren)) {
            const overlap = Math.min(last.bottom, bottom) - Math.max(last.top, entry.box.y);
            if (overlap >= 0.5 * Math.min(last.bottom - last.top, entry.box.h)) {
                last.members.push(entry);
                last.top = Math.min(last.top, entry.box.y);
                last.bottom = Math.max(last.bottom, bottom);
                return;
            }
        }
        rows.push({ members: [entry], top: entry.box.y, bottom });
    });

    const COLUMN_BUCKET = 60; // px; items this close in x count as the same column

    return rows.map((row): StackUnit => {
        if (row.members.length > 1) {
            const members = [...row.members].sort(
                (a, b) =>
                    Math.round(a.box.x / COLUMN_BUCKET) - Math.round(b.box.x / COLUMN_BUCKET) ||
                    a.box.y - b.box.y
            );
            return {
                background: null,
                sideBySide: true,
                items: members.map((m) => toStackItem(m.component, m.box, available, true)),
            };
        }

        const entry = row.members[0];
        const inside = entries
            .filter((e) => parentOf.get(e.component.id) === entry.component.id)
            .sort(byPosition);

        if (inside.length === 0) {
            return {
                background: null,
                items: [toStackItem(entry.component, entry.box, available)],
            };
        }

        const innerWidth = Math.max(available - STACK_SIDE_PADDING * 2, 120);
        return {
            background: toStackItem(entry.component, entry.box, available),
            items: inside.map((e) => toStackItem(e.component, e.box, innerWidth)),
        };
    });
}
    */}
import type { WebsiteComponent } from '../types/website.types';

// Every section is designed on a canvas that is always DESIGN_WIDTH px wide
// (xPercent / widthPercent are % of this width, canvasHeight is in px).
export const DESIGN_WIDTH = 1200;

// Below this container width the page is re-flowed into one column instead of
// being scaled down (scaled-down text would be unreadable on a phone).
export const STACK_BELOW = 900;

export const STACK_SIDE_PADDING = 16;
export const STACK_GAP = 16;

// These grow with their content when the column gets narrow (text wraps onto
// more lines, forms get taller), everything else keeps its aspect ratio.
const AUTO_HEIGHT_TYPES = new Set([
    'Text', 'Form', 'Card', 'CardGrid', 'IconLabel', 'Counter', 'Faq',
]);

// These fill the full column width on narrow screens so they all line up on
// one edge instead of zig-zagging left/right like on the desktop canvas.
const FILL_WIDTH_TYPES = new Set([
    'Text', 'Form', 'Card', 'CardGrid', 'IconLabel', 'Counter', 'Faq',
]);

type Box = { x: number; y: number; w: number; h: number };

export type StackItem = {
    component: WebsiteComponent;
    width: number | '100%';
    height: number | 'auto';
    minHeight?: number;
    align: 'flex-start' | 'center' | 'flex-end' | 'stretch';
};

export type StackUnit = {
    // A component that sits behind others (e.g. an image or container with text
    // on top of it). It is stretched over the whole group instead of being a
    // row of its own.
    background: StackItem | null;
    items: StackItem[];
    // Components that were side by side in the design (e.g. three cards). They
    // stay side by side while they fit and wrap onto the next line when not.
    sideBySide?: boolean;
};

function boxOf(component: WebsiteComponent, canvasHeight: number): Box {
    const s = component.style;
    return {
        x: ((s.xPercent ?? 0) / 100) * DESIGN_WIDTH,
        y: ((s.yPercent ?? 0) / 100) * canvasHeight,
        w: ((s.widthPercent ?? 20) / 100) * DESIGN_WIDTH,
        h: ((s.heightPercent ?? 10) / 100) * canvasHeight,
    };
}

function overlapArea(a: Box, b: Box): number {
    const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
    const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    return w > 0 && h > 0 ? w * h : 0;
}

// "inner" is mostly inside "outer" and outer is clearly the bigger of the two.
function isInside(inner: Box, outer: Box): boolean {
    const innerArea = inner.w * inner.h;
    const outerArea = outer.w * outer.h;
    if (innerArea <= 0 || outerArea < innerArea * 1.2) return false;
    return overlapArea(inner, outer) / innerArea >= 0.8;
}

const byPosition = (a: { box: Box }, b: { box: Box }) =>
    a.box.y - b.box.y || a.box.x - b.box.x;

// A Text box with no background color is just words on the page, so on a narrow
// screen it should be only as tall as its words (no leftover design height).
function hugsContent(component: WebsiteComponent): boolean {
    if (component.type !== 'Text') return false;
    const bg = String(component.style.backgroundColor ?? 'transparent').trim().toLowerCase();
    return bg === '' || bg === 'transparent';
}

function toStackItem(
    component: WebsiteComponent,
    box: Box,
    available: number,
    inRow = false
): StackItem {
    const shownWidth = Math.min(box.w, available);
    const k = box.w > 0 ? shownWidth / box.w : 1;
    const auto = AUTO_HEIGHT_TYPES.has(component.type);
    const scaledHeight = box.h * k;

    const centerX = (box.x + box.w / 2) / DESIGN_WIDTH;
    const fill = !inRow && FILL_WIDTH_TYPES.has(component.type);
    const stretch = fill || shownWidth >= available * 0.9;

    let align: StackItem['align'];
    if (stretch) align = 'stretch';
    else if (!inRow) align = 'center'; // single items: always centered, no zig-zag
    else align = centerX < 0.4 ? 'flex-start' : centerX > 0.6 ? 'flex-end' : 'center';

    // A narrow Text box sitting in the middle of the design (a centred heading
    // or subtitle) keeps looking centred once it is stretched to full width.
    const centredText =
        component.type === 'Text' &&
        !inRow &&
        centerX >= 0.4 &&
        centerX <= 0.6 &&
        box.w < DESIGN_WIDTH * 0.8;

    const base: WebsiteComponent = centredText
        ? { ...component, style: { ...component.style, textAlign: 'center' } }
        : component;

    return {
        component: shrinkText(base),
        width: stretch ? '100%' : shownWidth,
        height: auto ? 'auto' : Math.max(scaledHeight, Math.min(box.h, 160)),
        minHeight:
            auto && !hugsContent(component) ? Math.min(scaledHeight, box.h) : undefined,
        align,
    };
}

// Big headings (e.g. 48px) would wrap into 6 lines on a phone, so large text
// is scaled down a bit. Normal body text is left alone.
function shrinkText(component: WebsiteComponent): WebsiteComponent {
    if (component.type !== 'Text') return component;
    const size = parseFloat(String(component.style.fontSize ?? ''));
    if (!Number.isFinite(size) || size <= 24) return component;
    return {
        ...component,
        style: { ...component.style, fontSize: Math.max(24, Math.round(size * 0.6)) },
    };
}

// Turns one section's absolutely-positioned children into a top-to-bottom
// list of rows for narrow screens.
export function planStack(
    children: WebsiteComponent[],
    canvasHeight: number,
    available: number
): StackUnit[] {
    const entries = children.map((component) => ({
        component,
        box: boxOf(component, canvasHeight),
    }));

    // For each component, the smallest other component that sits behind it.
    const parentOf = new Map<string, string>();
    entries.forEach((inner) => {
        let best: (typeof entries)[number] | null = null;
        entries.forEach((outer) => {
            if (outer === inner || !isInside(inner.box, outer.box)) return;
            if (!best || outer.box.w * outer.box.h < best.box.w * best.box.h) best = outer;
        });
        if (best) parentOf.set(inner.component.id, (best as (typeof entries)[number]).component.id);
    });

    // A component that is itself on top of something stays a plain row of its
    // parent; only top-level components start a unit.
    const topLevel = entries.filter((e) => !parentOf.has(e.component.id)).sort(byPosition);

    type Entry = (typeof entries)[number];
    const hasChildren = (e: Entry) =>
        entries.some((o) => parentOf.get(o.component.id) === e.component.id);

    // Plain components that share (most of) the same vertical band form one
    // side-by-side row; everything else is a row of its own.
    const rows: { members: Entry[]; top: number; bottom: number }[] = [];
    topLevel.forEach((entry) => {
        const last = rows[rows.length - 1];
        const bottom = entry.box.y + entry.box.h;
        if (last && !hasChildren(entry) && !last.members.some(hasChildren)) {
            const overlap = Math.min(last.bottom, bottom) - Math.max(last.top, entry.box.y);
            if (overlap >= 0.5 * Math.min(last.bottom - last.top, entry.box.h)) {
                last.members.push(entry);
                last.top = Math.min(last.top, entry.box.y);
                last.bottom = Math.max(last.bottom, bottom);
                return;
            }
        }
        rows.push({ members: [entry], top: entry.box.y, bottom });
    });

    const COLUMN_BUCKET = 60; // px; items this close in x count as the same column

    return rows.map((row): StackUnit => {
        if (row.members.length > 1) {
            const members = [...row.members].sort(
                (a, b) =>
                    Math.round(a.box.x / COLUMN_BUCKET) - Math.round(b.box.x / COLUMN_BUCKET) ||
                    a.box.y - b.box.y
            );
            return {
                background: null,
                sideBySide: true,
                items: members.map((m) => toStackItem(m.component, m.box, available, true)),
            };
        }

        const entry = row.members[0];
        const inside = entries
            .filter((e) => parentOf.get(e.component.id) === entry.component.id)
            .sort(byPosition);

        if (inside.length === 0) {
            return {
                background: null,
                items: [toStackItem(entry.component, entry.box, available)],
            };
        }

        const innerWidth = Math.max(available - STACK_SIDE_PADDING * 2, 120);
        return {
            background: toStackItem(entry.component, entry.box, available),
            items: inside.map((e) => toStackItem(e.component, e.box, innerWidth)),
        };
    });
}