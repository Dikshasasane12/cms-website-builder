import { useState } from 'react';
import Icon from './Icon';
import { ICON_NAMES } from '../../utils/iconLibrary';
import './IconPicker.css';

type Props = { value?: string; onChange: (name: string) => void };

function IconPicker({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const names = q ? ICON_NAMES.filter((n) => n.toLowerCase().includes(q)) : ICON_NAMES;

  return (
    <div className="icon-picker">
      <button type="button" className="icon-picker-trigger" onClick={() => setOpen((o) => !o)}>
        <Icon name={value} size={18} />
        <span>{value || 'Choose icon'}</span>
      </button>

      {open && (
        <div className="icon-picker-popover">
          <input
            type="text"
            placeholder="Search icons…"
            value={query}
            autoFocus
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="icon-picker-grid">
            {names.map((name) => (
              <button
                key={name}
                type="button"
                title={name}
                className={name === value ? 'active' : ''}
                onClick={() => { onChange(name); setOpen(false); }}
              >
                <Icon name={name} size={20} />
              </button>
            ))}
            {names.length === 0 && <p className="effects-hint">No icons found</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export default IconPicker;