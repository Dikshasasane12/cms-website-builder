import { useState } from 'react';
import type { WebsiteComponent } from '../../../types/website.types';
import { getBoxShadow } from '../../../utils/effects';

interface Props {
    component: WebsiteComponent;
    isPreview?: boolean;
}

function FaqRenderer({ component }: Props) {
    const { content, style } = component;
    const items: { id: string; question: string; answer: string }[] = content.items ?? [];
    const allowMultiple = !!content.allowMultiple;
    const cards = (style.layout ?? 'cards') === 'cards';
    const accent = style.accentColor ?? '#4f46e5';
    const border = `${style.borderWidth ?? 1}px solid ${style.borderColor ?? '#e5e7eb'}`;

    const [open, setOpen] = useState<string[]>(
        content.firstOpen !== false && items[0] ? [items[0].id] : []
    );

    const toggle = (id: string) =>
        setOpen((cur) =>
            cur.includes(id)
                ? cur.filter((x) => x !== id)
                : allowMultiple ? [...cur, id] : [id]
        );

    const marker = (isOpen: boolean) =>
        style.iconStyle === 'chevron' ? (isOpen ? '▴' : '▾') : isOpen ? '−' : '+';

    return (
        <div
            style={{
                width: '100%', height: '100%', overflow: 'auto', boxSizing: 'border-box',
                display: 'flex', flexDirection: 'column',
                gap: cards ? style.gap ?? 10 : 0,
                opacity: (style.opacity ?? 100) / 100,
            }}
        >
            {items.map((item, index) => {
                const isOpen = open.includes(item.id);
                return (
                    <div
                        key={item.id}
                        style={{
                            background: cards ? style.backgroundColor : 'transparent',
                            border: cards ? border : 'none',
                            borderBottom: cards ? border : index === items.length - 1 ? 'none' : border,
                            borderRadius: cards ? style.borderRadius ?? 10 : 0,
                            boxShadow: cards ? getBoxShadow(style.boxShadow) : 'none',
                            flexShrink: 0,
                        }}
                    >
                        <button
                            type="button"
                            onClick={() => toggle(item.id)}
                            style={{
                                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                gap: 12, padding: style.padding ?? 16, background: 'transparent', border: 'none',
                                textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit',
                                fontSize: style.questionSize ?? 16, fontWeight: 600, color: style.questionColor,
                            }}
                        >
                            <span>{item.question}</span>
                            <span style={{ color: accent, fontSize: 20, lineHeight: 1, flexShrink: 0 }}>
                                {marker(isOpen)}
                            </span>
                        </button>

                        {isOpen && (
                            <div
                                style={{
                                    padding: `0 ${style.padding ?? 16}px ${style.padding ?? 16}px`,
                                    fontSize: style.answerSize ?? 14, color: style.answerColor,
                                    lineHeight: 1.6, whiteSpace: 'pre-wrap',
                                }}
                            >
                                {item.answer}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

export default FaqRenderer;