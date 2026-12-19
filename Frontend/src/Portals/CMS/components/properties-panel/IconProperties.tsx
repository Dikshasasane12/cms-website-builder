import type { Page, WebsiteComponent } from "../../types/website.types";
import IconPicker from "../common/IconPicker";
import { ColorField, LinkFields, NumberField, PositionFields } from "./CardFields";

type Props = {
  selected: WebsiteComponent;
  updateContent: (id: string, content: Record<string, unknown>) => void;
  updateStyle: (id: string, style: Record<string, unknown>) => void;
  pages: Page[];
};

function IconProperties({ selected, updateContent, updateStyle, pages }: Props) {
  const { id, content, style } = selected;
  const setStyle = (p: Record<string, unknown>) => updateStyle(id, p);

  return (
    <>
      <section>
        <h4>Icon</h4>
        <IconPicker value={content.iconName} onChange={(iconName) => updateContent(id, { iconName })} />
        <LinkFields item={content} pages={pages} onChange={(p) => updateContent(id, p)} />
      </section>

      <PositionFields style={style} onChange={setStyle} />

      <section>
        <h4>Icon Style</h4>
        <div className="field-row">
          <NumberField label="Size" value={style.iconSize} min={8} onChange={(v) => setStyle({ iconSize: v })} />
          <div>
            <label>Shape</label>
            <select value={style.iconShape ?? "circle"} onChange={(e) => setStyle({ iconShape: e.target.value })}>
              <option value="none">No background</option>
              <option value="circle">Circle</option>
              <option value="rounded">Rounded square</option>
            </select>
          </div>
        </div>
        <ColorField label="Icon Color" value={style.iconColor} onChange={(v) => setStyle({ iconColor: v })} />
        <ColorField label="Background" value={style.iconBg} onChange={(v) => setStyle({ iconBg: v })} />
        <label>Shadow</label>
        <select value={style.boxShadow ?? "none"} onChange={(e) => setStyle({ boxShadow: e.target.value })}>
          <option value="none">None</option>
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </select>
      </section>
    </>
  );
}

export default IconProperties;