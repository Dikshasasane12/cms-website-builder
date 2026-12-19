import type { WebsiteComponent } from "../../types/website.types";
import { getElement, MAP_COUNTRY_NAMES } from "../../utils/elementLibrary";
import { ColorField, NumberField, PositionFields } from "./CardFields";

type Props = {
  selected: WebsiteComponent;
  updateContent: (id: string, content: Record<string, unknown>) => void;
  updateStyle: (id: string, style: Record<string, unknown>) => void;
};

function ElementProperties({ selected, updateContent, updateStyle }: Props) {
  const { id, content, style } = selected;
  const def = getElement(content.elementId);
  const setStyle = (p: Record<string, unknown>) => updateStyle(id, p);
  const has = (c: string) => def?.controls.includes(c as never);
  const isTech = def?.category === "technology";
  const isMap = def?.category === "maps";

  if (!def) return <section><h4>Element</h4><p>Unknown element.</p></section>;

  return (
    <>
      <section>
        <h4>{def.label}</h4>
        <div className="btn-switcher">
          <button type="button" className={style.flipH ? "active" : ""} onClick={() => setStyle({ flipH: !style.flipH })}>
            Flip ↔
          </button>
          <button type="button" className={style.flipV ? "active" : ""} onClick={() => setStyle({ flipV: !style.flipV })}>
            Flip ↕
          </button>
        </div>
      </section>

      <PositionFields style={style} onChange={setStyle} />

      <section>
        <h4>Rotation</h4>

        <div className="field-row">
          <NumberField
            label="Angle (degrees)"
            value={style.rotation ?? 0}
            min={0}
            max={360}
            onChange={(v) => setStyle({ rotation: v })}
          />
        </div>

        <input
          type="range"
          min={0}
          max={360}
          step={1}
          value={style.rotation ?? 0}
          onChange={(e) => setStyle({ rotation: Number(e.target.value) })}
          style={{ width: '100%' }}
        />

        <div className="btn-switcher">
          <button type="button" onClick={() => setStyle({ rotation: 0 })}>
            Reset
          </button>
          <button type="button" onClick={() => setStyle({ rotation: 90 })}>
            90°
          </button>
          <button type="button" onClick={() => setStyle({ rotation: 180 })}>
            180°
          </button>
          <button type="button" onClick={() => setStyle({ rotation: 270 })}>
            270°
          </button>
        </div>
      </section>


      <section>
        <h4>Colors</h4>

        {has("fill") && (
          <ColorField
            label={isMap ? "Land color" : isTech ? "Main color" : "Color"}
            value={style.fill}
            onChange={(v) => setStyle({ fill: v })}
          />
        )}

        {has("fill2") && (
          <>
            {!isTech && (
              <label style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 10 }}>
                <input
                  type="checkbox"
                  checked={Boolean(style.fill2)}
                  onChange={(e) => setStyle({ fill2: e.target.checked ? "#7c3aed" : "" })}
                />
                Use gradient
              </label>
            )}
            {(isTech || style.fill2) && (
              <ColorField
                label={isTech ? "Second color" : "Gradient end color"}
                value={style.fill2}
                onChange={(v) => setStyle({ fill2: v })}
              />
            )}
            {!isTech && style.fill2 && (
              <NumberField label="Gradient angle" value={style.gradientAngle ?? 135} min={0} max={360}
                onChange={(v) => setStyle({ gradientAngle: v })} />
            )}
          </>
        )}

        {has("bg") && (
          <>
            <ColorField label="Background left" value={style.bgFrom} onChange={(v) => setStyle({ bgFrom: v })} />
            <ColorField label="Background middle" value={style.bgMid} onChange={(v) => setStyle({ bgMid: v })} />
            <ColorField label="Background right" value={style.bgTo} onChange={(v) => setStyle({ bgTo: v })} />
          </>
        )}

        {has("stroke") && (
          <ColorField label={isMap ? "Border color" : "Outline / line color"} value={style.stroke} onChange={(v) => setStyle({ stroke: v })} />
        )}

        <div className="field-row">
          {has("strokeWidth") && (
            <NumberField label="Outline width" value={style.strokeWidth} min={0} max={40}
              onChange={(v) => setStyle({ strokeWidth: v })} />
          )}
          {has("cornerRadius") && (
            <NumberField label="Corner radius" value={style.cornerRadius} min={0} max={500}
              onChange={(v) => setStyle({ cornerRadius: v })} />
          )}
        </div>
      </section>

      {isMap && (
        <section>
          <h4>Map</h4>
          <label>Highlight countries (comma separated)</label>
          <input
            type="text"
            list="element-country-names"
            placeholder="e.g. India, United States of America"
            value={content.highlight ?? ""}
            onChange={(e) => updateContent(id, { highlight: e.target.value })}
          />
          <datalist id="element-country-names">
            {MAP_COUNTRY_NAMES.map((n) => <option key={n} value={n} />)}
          </datalist>
          <ColorField label="Highlight color" value={style.highlightColor} onChange={(v) => setStyle({ highlightColor: v })} />

          <label style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 10 }}>
            <input
              type="checkbox"
              checked={Boolean(style.ocean) && style.ocean !== "transparent"}
              onChange={(e) => setStyle({ ocean: e.target.checked ? "#dbeafe" : "transparent" })}
            />
            Show sea / background color
          </label>
          {style.ocean && style.ocean !== "transparent" && (
            <ColorField label="Sea color" value={style.ocean} onChange={(v) => setStyle({ ocean: v })} />
          )}
        </section>
      )}

      <section>
        <h4>Effects</h4>
        <label>Opacity ({style.opacity ?? 100}%)</label>
        <input type="range" min={0} max={100} value={style.opacity ?? 100}
          onChange={(e) => setStyle({ opacity: Number(e.target.value) })} />
      </section>
    </>
  );
}

export default ElementProperties;