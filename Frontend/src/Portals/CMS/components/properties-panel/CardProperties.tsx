import type { Page, WebsiteComponent } from "../../types/website.types";
import { CardStyleFields, ItemFields, PositionFields } from "./CardFields";

type Props = {
  selected: WebsiteComponent;
  updateContent: (id: string, content: Record<string, unknown>) => void;
  updateStyle: (id: string, style: Record<string, unknown>) => void;
  pages: Page[];
};

function CardProperties({ selected, updateContent, updateStyle, pages }: Props) {
  const { id, content, style } = selected;
  const setStyle = (p: Record<string, unknown>) => updateStyle(id, p);

  return (
    <>
      <section>
        <h4>Content</h4>
        <ItemFields item={content} pages={pages} onChange={(p) => updateContent(id, p)} />
      </section>
      <PositionFields style={style} onChange={setStyle} />
      <CardStyleFields style={style} onChange={setStyle} />
    </>
  );
}

export default CardProperties;