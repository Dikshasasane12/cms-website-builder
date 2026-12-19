import type { WebsiteComponent } from '../../../types/website.types';

interface Props {
    component: WebsiteComponent;
    isPreview?: boolean;
}

function TableRenderer({ component }: Props) {
    const { content, style } = component;
    const rows: string[][] = content.rows ?? [];
    const showHeader = content.showHeader !== false;

    const headerBg = style.headerBg ?? '#2563eb';
    const headerColor = style.headerColor ?? '#ffffff';
    const rowBg = style.rowBg ?? '#ffffff';
    const altRowBg = style.altRowBg ?? '#f3f4f6';
    const textColor = style.textColor ?? '#111827';
    const striped = style.striped !== false;

    const cell = {
        border: `${style.borderWidth ?? 1}px solid ${style.borderColor ?? '#d1d5db'}`,
        padding: style.cellPadding ?? 10,
        textAlign: (style.textAlign ?? 'left') as 'left' | 'center' | 'right',
    };

    return (
        <div
            style={{
                width: '100%',
                height: '100%',
                overflow: 'auto',
                opacity: (style.opacity ?? 100) / 100,
                borderRadius: style.borderRadius ?? 0,
            }}
        >
            <table
                style={{
                    width: '100%',
                    height: '100%',
                    borderCollapse: 'collapse',
                    fontSize: style.fontSize ?? 14,
                    color: textColor,
                }}
            >
                <tbody>
                    {rows.map((row, r) => {
                        const isHeader = showHeader && r === 0;
                        const bodyIndex = showHeader ? r - 1 : r;
                        const bg = isHeader
                            ? headerBg
                            : striped && bodyIndex % 2 === 1
                                ? altRowBg
                                : rowBg;

                        return (
                            <tr key={r} style={{ background: bg }}>
                                {row.map((text, c) => {
                                    const Tag = isHeader ? 'th' : 'td';
                                    return (
                                        <Tag
                                            key={c}
                                            style={{
                                                ...cell,
                                                color: isHeader ? headerColor : textColor,
                                                fontWeight: isHeader ? 700 : 400,
                                            }}
                                        >
                                            {text}
                                        </Tag>
                                    );
                                })}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

export default TableRenderer;