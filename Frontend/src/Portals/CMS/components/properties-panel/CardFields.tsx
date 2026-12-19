import { useRef, type CSSProperties } from 'react';
import type { Page } from '../../types/website.types';
import IconPicker from '../common/IconPicker';
import { getButtonLinkType } from '../../utils/buttonLink';

type Patch = Record<string, unknown>;
type Obj = Record<string, any>;

export function ColorField({ label, value, onChange }: { label: string; value?: string; onChange: (v: string) => void }) {
  const swatch = value && /^#[0-9a-f]{6}$/i.test(value) ? value : '#ffffff';
  return (
    <>
      <label>{label}</label>
      <div className="color-input-row">
        <input type="color" className="color-swatch" value={swatch} onChange={(e) => onChange(e.target.value)} />
        <input type="text" className="color-hex-input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
      </div>
    </>
  );
}

export function NumberField({ label, value, onChange, min = 0, max }: {
  label: string; value?: number; onChange: (v: number) => void; min?: number; max?: number;
}) {
  return (
    <div>
      <label>{label}</label>
      <input type="number" min={min} max={max} value={value ?? 0} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

export function PositionFields({ style, onChange }: { style: Obj; onChange: (p: Patch) => void }) {
  return (
    <section>
      <h4>Position &amp; Size</h4>
      <div className="field-row">
        <NumberField label="X %" value={style.xPercent} max={100} onChange={(v) => onChange({ xPercent: v })} />
        <NumberField label="Y %" value={style.yPercent} max={100} onChange={(v) => onChange({ yPercent: v })} />
      </div>
      <div className="field-row">
        <NumberField label="Width %" value={style.widthPercent} min={5} max={100} onChange={(v) => onChange({ widthPercent: v })} />
        <NumberField label="Height %" value={style.heightPercent} min={5} max={100} onChange={(v) => onChange({ heightPercent: v })} />
      </div>
    </section>
  );
}

export function LinkFields({ item, onChange, pages }: { item: Obj; onChange: (p: Patch) => void; pages: Page[] }) {
  const linkType = getButtonLinkType(item);
  return (
    <>
      <label>When clicked, go to</label>
      <select value={linkType} onChange={(e) => onChange({ linkType: e.target.value })}>
        <option value="none">Nothing</option>
        <option value="page">A page in this website</option>
        <option value="url">An external URL</option>
      </select>

      {linkType === 'page' && (
        <>
          <label>Page</label>
          <select
            value={item.linkedPageId ?? ''}
            onChange={(e) => onChange({ linkedPageId: e.target.value ? Number(e.target.value) : null })}
          >
            <option value="">Choose a page…</option>
            {pages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </>
      )}

      {linkType === 'url' && (
        <>
          <label>Link URL</label>
          <input type="text" placeholder="https://..." value={item.link ?? ''} onChange={(e) => onChange({ link: e.target.value })} />
        </>
      )}
    </>
  );
}

const MAX_IMAGE_MB = 2;

const pickBtn = (active: boolean): CSSProperties => ({
  flex: 1,
  padding: '8px 0',
  borderRadius: 8,
  border: `1.5px solid ${active ? '#4f46e5' : '#d1d5db'}`,
  background: active ? '#4f46e5' : '#ffffff',
  color: active ? '#ffffff' : '#111827',
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
});

// Show: Icon / Image / None + image link, upload, style, height, fit, remove
function ImageFields({ item, onChange }: { item: Obj; onChange: (p: Patch) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const mode: string = item.imageMode ?? 'icon';
  const url: string = item.imageUrl ?? '';
  const uploaded = url.startsWith('data:');

  const upload = (file: File) => {
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      alert(`Image is larger than ${MAX_IMAGE_MB} MB. Please use an image link instead.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onChange({ imageUrl: String(reader.result), imageMode: 'image' });
    reader.readAsDataURL(file);
  };

  return (
    <>
      <label>Show</label>
      <div style={{ display: 'flex', gap: 6 }}>
        {[['icon', 'Icon'], ['image', 'Image'], ['none', 'None']].map(([value, text]) => (
          <button key={value} type="button" style={pickBtn(mode === value)} onClick={() => onChange({ imageMode: value })}>
            {text}
          </button>
        ))}
      </div>

      {mode === 'icon' && (
        <>
          <label>Icon</label>
          <IconPicker value={item.iconName} onChange={(iconName) => onChange({ iconName })} />
        </>
      )}

      {mode === 'image' && (
        <>
          <label>Image Link</label>
          <input
            type="text"
            placeholder="https://..."
            value={uploaded ? '' : url}
            onChange={(e) => onChange({ imageUrl: e.target.value })}
          />

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) upload(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            style={{
              display: 'block', width: '100%', marginTop: 8, padding: '10px 12px',
              borderRadius: 8, border: 'none', background: '#4f46e5', color: '#ffffff',
              fontSize: 13, fontWeight: 700, cursor: 'pointer',
            }}
          >
            {uploaded ? 'Replace image' : 'Upload from device'} (max {MAX_IMAGE_MB} MB)
          </button>

          <label>Image Style</label>
          <select value={item.imageStyle ?? 'banner'} onChange={(e) => onChange({ imageStyle: e.target.value })}>
            <option value="banner">Banner (Top)</option>
            <option value="round">Round picture</option>
            <option value="square">Rounded square</option>
          </select>

          <label>Image Height (px)</label>
          <input
            type="number"
            min={40}
            max={600}
            value={item.imageHeight ?? 160}
            onChange={(e) => onChange({ imageHeight: Number(e.target.value) })}
          />

          <label>Image Fit</label>
          <select value={item.imageFit ?? 'cover'} onChange={(e) => onChange({ imageFit: e.target.value })}>
            <option value="cover">Cover</option>
            <option value="contain">Contain</option>
          </select>

          <button
            type="button"
            onClick={() => onChange({ imageUrl: '' })}
            disabled={!url}
            style={{
              display: 'block', width: '100%', marginTop: 10, padding: '9px 12px',
              borderRadius: 8, border: '1.5px solid #dc2626', background: '#fef2f2',
              color: '#dc2626', fontSize: 13, fontWeight: 700,
              cursor: url ? 'pointer' : 'not-allowed', opacity: url ? 1 : 0.5,
            }}
          >
            Remove Image
          </button>
        </>
      )}
    </>
  );
}

// Image/icon + title + description + link text + link target (one card's content)
export function ItemFields({ item, onChange, pages }: { item: Obj; onChange: (p: Patch) => void; pages: Page[] }) {
  return (
    <>
      <ImageFields item={item} onChange={onChange} />
      <label>Title</label>
      <input type="text" value={item.title ?? ''} onChange={(e) => onChange({ title: e.target.value })} />
      <label>Description</label>
      <textarea value={item.description ?? ''} onChange={(e) => onChange({ description: e.target.value })} />
      <label>Link text (optional)</label>
      <input type="text" placeholder="Learn More" value={item.linkLabel ?? ''} onChange={(e) => onChange({ linkLabel: e.target.value })} />
      <LinkFields item={item} onChange={onChange} pages={pages} />
    </>
  );
}

export function CardStyleFields({ style, onChange }: { style: Obj; onChange: (p: Patch) => void }) {
  return (
    <>
      <section>
        <h4>Layout</h4>
        <label>Card layout</label>
        <select value={style.layout ?? 'stacked'} onChange={(e) => onChange({ layout: e.target.value })}>
          <option value="stacked">Icon on top</option>
          <option value="horizontal">Icon on the left</option>
          <option value="iconLabel">Icon + label only</option>
        </select>
        <label>Text alignment</label>
        <select value={style.textAlign ?? 'center'} onChange={(e) => onChange({ textAlign: e.target.value })}>
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </select>
      </section>

      <section>
        <h4>Icon Style</h4>
        <div className="field-row">
          <NumberField label="Size" value={style.iconSize} min={8} onChange={(v) => onChange({ iconSize: v })} />
          <div>
            <label>Shape</label>
            <select value={style.iconShape ?? 'rounded'} onChange={(e) => onChange({ iconShape: e.target.value })}>
              <option value="none">No background</option>
              <option value="circle">Circle</option>
              <option value="rounded">Rounded square</option>
            </select>
          </div>
        </div>
        <ColorField label="Icon Color" value={style.iconColor} onChange={(v) => onChange({ iconColor: v })} />
        <ColorField label="Icon Background" value={style.iconBg} onChange={(v) => onChange({ iconBg: v })} />
      </section>

      <section>
        <h4>Text Style</h4>
        <div className="field-row">
          <NumberField label="Title Size" value={style.titleSize} min={8} onChange={(v) => onChange({ titleSize: v })} />
          <NumberField label="Text Size" value={style.textSize} min={8} onChange={(v) => onChange({ textSize: v })} />
        </div>
        <ColorField label="Title Color" value={style.titleColor} onChange={(v) => onChange({ titleColor: v })} />
        <ColorField label="Text Color" value={style.textColor} onChange={(v) => onChange({ textColor: v })} />
        <ColorField label="Link Color" value={style.linkColor} onChange={(v) => onChange({ linkColor: v })} />
      </section>

      <section>
        <h4>Card Style</h4>
        <ColorField label="Background" value={style.backgroundColor} onChange={(v) => onChange({ backgroundColor: v })} />
        <ColorField label="Border Color" value={style.borderColor} onChange={(v) => onChange({ borderColor: v })} />
        <div className="field-row">
          <NumberField label="Border (px)" value={style.borderWidth} onChange={(v) => onChange({ borderWidth: v })} />
          <NumberField label="Radius" value={style.borderRadius} onChange={(v) => onChange({ borderRadius: v })} />
        </div>
        <div className="field-row">
          <NumberField label="Padding" value={style.padding} onChange={(v) => onChange({ padding: v })} />
          <NumberField label="Inner gap" value={style.innerGap} onChange={(v) => onChange({ innerGap: v })} />
        </div>
        <label>Shadow</label>
        <select value={style.boxShadow ?? 'none'} onChange={(e) => onChange({ boxShadow: e.target.value })}>
          <option value="none">None</option>
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </select>
        <label>Opacity ({style.opacity ?? 100}%)</label>
        <input type="range" min={0} max={100} value={style.opacity ?? 100} onChange={(e) => onChange({ opacity: Number(e.target.value) })} />
      </section>
    </>
  );
}