{/*
import { useEffect, useRef, useState, type DragEvent, type ComponentType, type ReactNode } from "react";
import "./Canvas.css";
import SectionThemeGallery from "../theme/SectionThemeGallery";
import SectionTemplateGallery from "../theme/SectionTemplateGallery";
import ElementsPanel from "./ElementsPanel";
import { useBuilderStore, selectGroupAction } from "../../store/builder.store";
import {
  NavbarIcon, FooterIcon, TextIcon, ImageIcon, ButtonIcon, ContainerIcon, FormIcon,
  CarouselIcon, SearchIcon, LogoTickerIcon, TextTickerIcon, IconComponentIcon, CardIcon,
  CardGridIcon, IconLabelIcon, ElementsIcon, LocationMapIcon, LinkIcon, TableIcon,
  VideoIcon, AudioIcon, FaqIcon, CounterIcon, ThemesIcon,
} from "./paletteIcons";

type PaletteProps = {
  isNavbarAdded: boolean;
  isFooterAdded: boolean;
};

type IconType = ComponentType<{ className?: string }>;

type ComponentKind =
  | "Text" | "Image" | "Button" | "Container" | "Form" | "Carousel" | "Search"
  | "LogoTicker" | "TextTicker" | "Icon" | "Card" | "CardGrid" | "IconLabel"
  | "LocationMap" | "Link" | "Table" | "Video" | "Audio" | "Faq" | "Counter";

type Item = { type: ComponentKind; label: string; Icon: IconType; badge: string };

const BASIC: Item[] = [
  { type: "Text", label: "Text", Icon: TextIcon, badge: "text" },
  { type: "Image", label: "Image", Icon: ImageIcon, badge: "image" },
  { type: "Button", label: "Button", Icon: ButtonIcon, badge: "button" },
  { type: "Link", label: "Link", Icon: LinkIcon, badge: "link" },
  { type: "Container", label: "Container", Icon: ContainerIcon, badge: "container" },
  { type: "Icon", label: "Icon", Icon: IconComponentIcon, badge: "icon" },
];

const MEDIA: Item[] = [
  { type: "Video", label: "Video", Icon: VideoIcon, badge: "video" },
  { type: "Audio", label: "Audio", Icon: AudioIcon, badge: "audio" },
  { type: "Carousel", label: "Carousel", Icon: CarouselIcon, badge: "carousel" },
  { type: "LogoTicker", label: "Logo Ticker", Icon: LogoTickerIcon, badge: "logoticker" },
  { type: "TextTicker", label: "Running Text", Icon: TextTickerIcon, badge: "textticker" },
];

const CONTENT: Item[] = [
  { type: "Card", label: "Card", Icon: CardIcon, badge: "card" },
  { type: "CardGrid", label: "Card Grid", Icon: CardGridIcon, badge: "cardgrid" },
  { type: "IconLabel", label: "Icon Label", Icon: IconLabelIcon, badge: "iconlabel" },
  { type: "Faq", label: "FAQ", Icon: FaqIcon, badge: "faq" },
  { type: "Counter", label: "Counter", Icon: CounterIcon, badge: "counter" },
  { type: "Table", label: "Table", Icon: TableIcon, badge: "table" },
  { type: "LocationMap", label: "Location Map", Icon: LocationMapIcon, badge: "locationmap" },
];

const FORMS: Item[] = [
  { type: "Form", label: "Form", Icon: FormIcon, badge: "form" },
  { type: "Search", label: "Search Bar", Icon: SearchIcon, badge: "search" },
];

type CategoryId = "page" | "layouts" | "basic" | "media" | "content" | "forms" | "elements";

const CATEGORIES: { id: CategoryId; label: string; Icon: IconType }[] = [
  { id: "page", label: "Page", Icon: NavbarIcon },
  { id: "layouts", label: "Layouts", Icon: ThemesIcon },
  { id: "basic", label: "Basic", Icon: TextIcon },
  { id: "media", label: "Media", Icon: VideoIcon },
  { id: "content", label: "Content", Icon: CardGridIcon },
  { id: "forms", label: "Forms", Icon: FormIcon },
  { id: "elements", label: "Elements", Icon: ElementsIcon },
];

function Palette({ isNavbarAdded, isFooterAdded }: PaletteProps) {
  const [active, setActive] = useState<CategoryId>("basic");

  const groupAction = useBuilderStore(selectGroupAction);
  const groupSelected = useBuilderStore((state) => state.groupSelected);
  const ungroupSelected = useBuilderStore((state) => state.ungroupSelected);

  const startOuterDrag = (event: DragEvent<HTMLDivElement>, type: "Navbar" | "Footer") => {
    event.dataTransfer.setData("website-outer-type", type);
    event.dataTransfer.effectAllowed = "copy";
  };

  const startComponentDrag = (event: DragEvent<HTMLDivElement>, type: ComponentKind) => {
    event.dataTransfer.setData("website-component-type", type);
    event.dataTransfer.effectAllowed = "copy";
  };

  const renderItems = (items: Item[]) =>
    items.map(({ type, label, Icon, badge }) => (
      <div
        key={type}
        className="palette-item"
        draggable
        onDragStart={(event) => startComponentDrag(event, type)}
      >
        <span className={`palette-icon-badge palette-icon-badge-${badge}`}>
          <Icon className="palette-icon" />
        </span>
        <strong>{label}</strong>
      </div>
    ));

  const activeLabel = CATEGORIES.find((c) => c.id === active)?.label ?? "";

  return (
    <div className="palette palette-b">
      <div className="palette-rail-wrap">
        <nav className="palette-rail">
          {CATEGORIES.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`rail-btn ${active === id ? "active" : ""}`}
              onClick={() => setActive(id)}
            >
              <Icon className="palette-icon" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="palette-flyout">
          <h4>{activeLabel}</h4>

          {active === "page" && (
            <>
              <div
                className={`palette-item ${isNavbarAdded ? "palette-item-disabled" : ""}`}
                draggable={!isNavbarAdded}
                onDragStart={(event) => startOuterDrag(event, "Navbar")}
              >
                <span className="palette-icon-badge palette-icon-badge-navbar">
                  <NavbarIcon className="palette-icon" />
                </span>
                <strong>Navbar</strong>
                {isNavbarAdded && <span>Added</span>}
              </div>

              <div
                className={`palette-item ${isFooterAdded ? "palette-item-disabled" : ""}`}
                draggable={!isFooterAdded}
                onDragStart={(event) => startOuterDrag(event, "Footer")}
              >
                <span className="palette-icon-badge palette-icon-badge-footer">
                  <FooterIcon className="palette-icon" />
                </span>
                <strong>Footer</strong>
                {isFooterAdded && <span>Added</span>}
              </div>
            </>
          )}

          {active === "layouts" && (
            <>
              <SectionThemeGallery />
              <SectionTemplateGallery />
            </>
          )}

          {active === "basic" && renderItems(BASIC)}
          {active === "media" && renderItems(MEDIA)}
          {active === "content" && renderItems(CONTENT)}
          {active === "forms" && renderItems(FORMS)}
          {active === "elements" && <ElementsPanel />}
        </div>
      </div>

      <button
        type="button"
        className="palette-group-btn"
        disabled={groupAction === "none"}
        onClick={() => (groupAction === "ungroup" ? ungroupSelected() : groupSelected())}
      >
        {groupAction === "ungroup" ? "Ungroup" : "Group"}
      </button>
      <p className="palette-group-hint">
        {groupAction === "ungroup"
          ? "These items are grouped. Click to ungroup."
          : groupAction === "group"
            ? "Click to group the selected items."
            : "Shift+click two or more components to group them."}
      </p>
    </div>
  );
}

export default Palette;
*/}
import { useEffect, useRef, useState, type DragEvent, type ComponentType, type ReactNode } from "react";
import "./Canvas.css";
import SectionThemeGallery from "../theme/SectionThemeGallery";
import SectionTemplateGallery from "../theme/SectionTemplateGallery";
import ElementsPanel from "./ElementsPanel";
import { useBuilderStore, selectGroupAction } from "../../store/builder.store";
import {
  NavbarIcon, FooterIcon, TextIcon, ImageIcon, ButtonIcon, ContainerIcon, FormIcon,
  CarouselIcon, SearchIcon, LogoTickerIcon, TextTickerIcon, IconComponentIcon, CardIcon,
  CardGridIcon, IconLabelIcon, ElementsIcon, LocationMapIcon, LinkIcon, TableIcon,
  VideoIcon, AudioIcon, FaqIcon, CounterIcon, ThemesIcon,
} from "./paletteIcons";
import UploadsPanel from "../uploads/UploadsPanel";
import { addComponentToCanvas } from "../uploads/addToCanvas";
type PaletteProps = {
  isNavbarAdded: boolean;
  isFooterAdded: boolean;
  // Whether the panel next to the rail is open. The parent owns this so the
  // page layout can give the canvas the freed space.
  panelOpen: boolean;
  onPanelOpenChange: (open: boolean) => void;
  pagesContent: ReactNode;
};

type IconType = ComponentType<{ className?: string }>;

type ComponentKind =
  | "Text" | "Image" | "Button" | "Container" | "Form" | "Carousel" | "Search"
  | "LogoTicker" | "TextTicker" | "Icon" | "Card" | "CardGrid" | "IconLabel"
  | "LocationMap" | "Link" | "Table" | "Video" | "Audio" | "Faq" | "Counter";

type Item = { type: ComponentKind; label: string; Icon: IconType; badge: string };

const BASIC: Item[] = [
  { type: "Text", label: "Text", Icon: TextIcon, badge: "text" },
  { type: "Image", label: "Image", Icon: ImageIcon, badge: "image" },
  { type: "Button", label: "Button", Icon: ButtonIcon, badge: "button" },
  { type: "Link", label: "Link", Icon: LinkIcon, badge: "link" },
  { type: "Container", label: "Container", Icon: ContainerIcon, badge: "container" },
  { type: "Icon", label: "Icon", Icon: IconComponentIcon, badge: "icon" },
];

const MEDIA: Item[] = [
  { type: "Video", label: "Video", Icon: VideoIcon, badge: "video" },
  { type: "Audio", label: "Audio", Icon: AudioIcon, badge: "audio" },
  { type: "Carousel", label: "Carousel", Icon: CarouselIcon, badge: "carousel" },
  { type: "LogoTicker", label: "Logo Ticker", Icon: LogoTickerIcon, badge: "logoticker" },
  { type: "TextTicker", label: "Running Text", Icon: TextTickerIcon, badge: "textticker" },
];

const CONTENT: Item[] = [
  { type: "Card", label: "Card", Icon: CardIcon, badge: "card" },
  { type: "CardGrid", label: "Card Grid", Icon: CardGridIcon, badge: "cardgrid" },
  { type: "IconLabel", label: "Icon Label", Icon: IconLabelIcon, badge: "iconlabel" },
  { type: "Faq", label: "FAQ", Icon: FaqIcon, badge: "faq" },
  { type: "Counter", label: "Counter", Icon: CounterIcon, badge: "counter" },
  { type: "Table", label: "Table", Icon: TableIcon, badge: "table" },
  { type: "LocationMap", label: "Location Map", Icon: LocationMapIcon, badge: "locationmap" },
];

const FORMS: Item[] = [
  { type: "Form", label: "Form", Icon: FormIcon, badge: "form" },
  { type: "Search", label: "Search Bar", Icon: SearchIcon, badge: "search" },
];

type CategoryId = "page" | "layouts" | "basic" | "media" | "content" | "forms" | "elements" | "uploads";
type LayoutView = "themes" | "templates" | null;

const CATEGORIES: { id: CategoryId; label: string; Icon: IconType }[] = [
  { id: "page", label: "Page", Icon: NavbarIcon },
  { id: "layouts", label: "Layouts", Icon: ThemesIcon },
  { id: "basic", label: "Basic", Icon: TextIcon },
  { id: "media", label: "Media", Icon: VideoIcon },
  { id: "content", label: "Content", Icon: CardGridIcon },
  { id: "forms", label: "Forms", Icon: FormIcon },
  { id: "elements", label: "Elements", Icon: ElementsIcon },
  { id: "uploads", label: "Uploads", Icon: ImageIcon },
];

function Palette({ isNavbarAdded, isFooterAdded, panelOpen, onPanelOpenChange, pagesContent }: PaletteProps) {
  const [active, setActive] = useState<CategoryId>("basic");
  const [layoutView, setLayoutView] = useState<LayoutView>(null);
  const railRef = useRef<HTMLElement>(null);
  const flyoutRef = useRef<HTMLDivElement>(null);
  const isTouch = typeof window !== "undefined" &&
    (window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0);
  const isMobileSheet = typeof window !== "undefined" &&
    window.matchMedia("(max-width: 768px) and (pointer: coarse)").matches;

  const groupAction = useBuilderStore(selectGroupAction);
  const groupSelected = useBuilderStore((state) => state.groupSelected);
  const ungroupSelected = useBuilderStore((state) => state.ungroupSelected);

  useEffect(() => {
    if (!panelOpen || active !== "layouts") setLayoutView(null);
  }, [active, panelOpen]);

  useEffect(() => {
    if (!panelOpen || !isMobileSheet) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLayoutView(null);
        onPanelOpenChange(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isMobileSheet, onPanelOpenChange, panelOpen]);

  useEffect(() => {
    if (!panelOpen || !isMobileSheet) return;
    const closeOnOutsideTap = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (railRef.current?.contains(target) || flyoutRef.current?.contains(target)) return;
      onPanelOpenChange(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideTap, true);
    return () => document.removeEventListener("pointerdown", closeOnOutsideTap, true);
  }, [isMobileSheet, onPanelOpenChange, panelOpen]);

  const startOuterDrag = (event: DragEvent<HTMLDivElement>, type: "Navbar" | "Footer") => {
    event.dataTransfer.setData("website-outer-type", type);
    event.dataTransfer.effectAllowed = "copy";
  };

  const startComponentDrag = (event: DragEvent<HTMLDivElement>, type: ComponentKind) => {
    event.dataTransfer.setData("website-component-type", type);
    event.dataTransfer.effectAllowed = "copy";
  };

  // A rail button opens its category. Pressing the one that is already open closes the panel.
  const selectCategory = (id: CategoryId) => {
    if (panelOpen && active === id) {
      setLayoutView(null);
      onPanelOpenChange(false);
      return;
    }
    setActive(id);
    setLayoutView(null);
    onPanelOpenChange(true);
  };

  const renderItems = (items: Item[]) =>
    items.map(({ type, label, Icon, badge }) => (
      <div
        key={type}
        className="palette-item"
        role={isTouch ? "button" : undefined}
        tabIndex={isTouch ? 0 : undefined}
        draggable={!isTouch}
        onDragStart={(event) => startComponentDrag(event, type)}
        onClick={() => {
          if (!isTouch) return;
          addComponentToCanvas(type);
          onPanelOpenChange(false);
        }}
        onKeyDown={(event) => {
          if (isTouch && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            addComponentToCanvas(type);
            onPanelOpenChange(false);
          }
        }}
      >
        <span className={`palette-icon-badge palette-icon-badge-${badge}`}>
          <Icon className="palette-icon" />
        </span>
        <strong>{label}</strong>
      </div>
    ));

  const activeLabel = CATEGORIES.find((c) => c.id === active)?.label ?? "";

  return (
    <div className="palette palette-b">
      <div className="palette-rail-wrap">
        <nav className="palette-rail" aria-label="Builder tools" ref={railRef}>
          {CATEGORIES.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`rail-btn ${panelOpen && active === id ? "active" : ""}`}
              onClick={() => selectCategory(id)}
            >
              <Icon className="palette-icon" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {panelOpen && (
          <div className="palette-flyout" ref={flyoutRef}>
            {!(isMobileSheet && active === "layouts" && layoutView) && (
              <div className="palette-flyout-head">
                <h4>{activeLabel}</h4>
                <button
                  type="button"
                  className="panel-x"
                  onClick={() => onPanelOpenChange(false)}
                  aria-label="Close panel"
                  title="Close panel"
                >
                  ×
                </button>
              </div>
            )}

            {active === "page" && (
              <>
                <div className="palette-page-manager">{pagesContent}</div>
                <div
                  className={`palette-item ${isNavbarAdded ? "palette-item-disabled" : ""}`}
                  draggable={!isNavbarAdded}
                  onDragStart={(event) => startOuterDrag(event, "Navbar")}
                >
                  <span className="palette-icon-badge palette-icon-badge-navbar">
                    <NavbarIcon className="palette-icon" />
                  </span>
                  <strong>Navbar</strong>
                  {isNavbarAdded && <span>Added</span>}
                </div>

                <div
                  className={`palette-item ${isFooterAdded ? "palette-item-disabled" : ""}`}
                  draggable={!isFooterAdded}
                  onDragStart={(event) => startOuterDrag(event, "Footer")}
                >
                  <span className="palette-icon-badge palette-icon-badge-footer">
                    <FooterIcon className="palette-icon" />
                  </span>
                  <strong>Footer</strong>
                  {isFooterAdded && <span>Added</span>}
                </div>
              </>
            )}

            {active === "layouts" && (
              isMobileSheet ? (
                layoutView === "themes" ? (
                  <SectionThemeGallery
                    mobileSheet
                    mobileView
                    onBack={() => setLayoutView(null)}
                    onClose={() => {
                      setLayoutView(null);
                      onPanelOpenChange(false);
                    }}
                  />
                ) : layoutView === "templates" ? (
                  <SectionTemplateGallery
                    mobileSheet
                    mobileView
                    onBack={() => setLayoutView(null)}
                    onClose={() => {
                      setLayoutView(null);
                      onPanelOpenChange(false);
                    }}
                  />
                ) : (
                  <>
                    <SectionThemeGallery mobileSheet onOpenMobile={() => setLayoutView("themes")} />
                    <SectionTemplateGallery mobileSheet onOpenMobile={() => setLayoutView("templates")} />
                  </>
                )
              ) : (
                <>
                  <SectionThemeGallery />
                  <SectionTemplateGallery />
                </>
              )
            )}

            {active === "basic" && renderItems(BASIC)}
            {active === "media" && renderItems(MEDIA)}
            {active === "content" && renderItems(CONTENT)}
            {active === "forms" && renderItems(FORMS)}
            {active === "elements" && <ElementsPanel />}
            {active === "uploads" && <UploadsPanel />}
          </div>
        )}
      </div>

      <button
        type="button"
        className="palette-group-btn"
        disabled={groupAction === "none"}
        onClick={() => (groupAction === "ungroup" ? ungroupSelected() : groupSelected())}
      >
        {groupAction === "ungroup" ? "Ungroup" : "Group"}
      </button>
      <p className="palette-group-hint">
        {groupAction === "ungroup"
          ? "These items are grouped. Click to ungroup."
          : groupAction === "group"
            ? "Click to group the selected items."
            : "Shift+click two or more components to group them."}
      </p>
    </div>
  );
}

export default Palette;