import { useState, useEffect } from "react";
import type { NavbarData, NavLink, NavbarItemKey, ItemPosition, MenuType } from "../../types/website.types";
import DraggableBarItem from "../common/DraggableBarItem";
import { resolveMediaUrl } from "../../../../config/mediaUrl";

import "./Navbar.css";

const DEFAULT_NAVBAR_ORDER: NavbarItemKey[] = ["logo", "links", "button"];

// Default left-to-right spread used the first time a piece is dragged
// (or for a site saved before free positioning existed).
const DEFAULT_POSITIONS: Record<NavbarItemKey, ItemPosition> = {
  logo: { xPercent: 2, yPercent: 50 },
  links: { xPercent: 45, yPercent: 50 },
  button: { xPercent: 85, yPercent: 50 },
};

function getPosition(data: NavbarData, key: NavbarItemKey): ItemPosition {
  if (data.positions?.[key]) {
    return data.positions[key]!;
  }

  // No saved position yet — spread pieces out left-to-right following
  // `order` (or the hardcoded default) so they don't all stack at 0,50.
  const order = data.order && data.order.length > 0 ? data.order : DEFAULT_NAVBAR_ORDER;
  const index = order.indexOf(key);
  const slot = index === -1 ? DEFAULT_NAVBAR_ORDER.indexOf(key) : index;
  const spread: ItemPosition[] = [
    { xPercent: 2, yPercent: 50 },
    { xPercent: 45, yPercent: 50 },
    { xPercent: 85, yPercent: 50 },
  ];
  return spread[slot] ?? DEFAULT_POSITIONS[key];
}

type NavbarProps = {
  data: NavbarData;
  isSelected: boolean;
  onSelect: () => void;
  isPreviewMode: boolean;
  onNavigate: (pageId: number | null) => void;
  currentPageId: number;
  // Only passed in the editor canvas — lets pieces be dragged to a new
  // spot. Absent (or isPreviewMode true) means pieces render at their
  // saved position but can't be moved.
  onUpdateItemPosition?: (key: NavbarItemKey, xPercent: number, yPercent: number) => void;
};

// One desktop nav item. Plain link if it has no children; otherwise a
// hover-opened dropdown trigger (click also toggles it, so it still works
// on touch devices where there's no hover).
{/*
function DesktopNavItem({
  link,
  currentPageId,
  activeLinkStyle,
  textColor,
  isPreviewMode,
  onLinkClick,
}: {
  link: NavLink;
  currentPageId: number;
  activeLinkStyle: NavbarData["activeLinkStyle"];
  textColor: string;
  isPreviewMode: boolean;
  onLinkClick: (e: React.MouseEvent, linkedPageId: number | null) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const hasChildren = !!link.children && link.children.length > 0;

  const activeClass =
    link.linkedPageId === currentPageId ? `active active-${activeLinkStyle}` : "";

  if (!hasChildren) {
    return (
      <a
        href="#"
        className={activeClass}
        style={{ color: textColor }}
        onClick={(e) => onLinkClick(e, link.linkedPageId)}
      >
        {link.label}
      </a>
    );
  }

  return (
    <div
      className="navbar-dropdown"
      onMouseEnter={() => isPreviewMode && setIsOpen(true)}
      onMouseLeave={() => isPreviewMode && setIsOpen(false)}
    >
      <a
        href="#"
        className={`navbar-dropdown-trigger ${activeClass}`}
        style={{ color: textColor }}
        onClick={(e) => {
          if (isPreviewMode) {
            e.preventDefault();
            e.stopPropagation();
            setIsOpen((prev) => !prev);
          } else {
            onLinkClick(e, link.linkedPageId);
          }
        }}
      >
        {link.label}
        <span className="navbar-dropdown-caret">▾</span>
      </a>

      {isOpen && (
        <div className="navbar-dropdown-menu">
          {link.children!.map((child) => (
            <a
              key={child.id}
              href="#"
              className={child.linkedPageId === currentPageId ? `active active-${activeLinkStyle}` : ""}
              onClick={(e) => {
                onLinkClick(e, child.linkedPageId);
                setIsOpen(false);
              }}
            >
              {child.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
*/}
function DesktopNavItem({
  link,
  currentPageId,
  activeLinkStyle,
  textColor,
  isPreviewMode,
  onLinkClick,
  menuType,
}: {
  link: NavLink;
  currentPageId: number;
  activeLinkStyle: NavbarData["activeLinkStyle"];
  textColor: string;
  isPreviewMode: boolean;
  onLinkClick: (e: React.MouseEvent, linkedPageId: number | null) => void;
  menuType: MenuType;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const hasChildren = !!link.children && link.children.length > 0;

  const activeClass =
    link.linkedPageId === currentPageId ? `active active-${activeLinkStyle}` : "";

  if (!hasChildren) {
    return (
      <a
        href="#"
        className={`${activeClass} ${menuType === "tabs" ? "navbar-tab" : ""}`}
        style={{ color: textColor }}
        onClick={(e) => onLinkClick(e, link.linkedPageId)}
      >
        {link.label}
      </a>
    );
  }

  const childLink = (child: NavLink) => (
    <a
      key={child.id}
      href="#"
      className={child.linkedPageId === currentPageId ? `active active-${activeLinkStyle}` : ""}
      onClick={(e) => {
        onLinkClick(e, child.linkedPageId);
        setIsOpen(false);
      }}
    >
      {child.label}
    </a>
  );

  const renderChild = (child: NavLink) => {
    const subs = child.children ?? [];

    // Mega: every child is a column, its own children are the items under it.
    if (menuType === "mega") {
      return (
        <div className="navbar-mega-col" key={child.id}>
          <div className="navbar-mega-title">{childLink(child)}</div>
          {subs.map(childLink)}
        </div>
      );
    }

    // Flyout: a child that has its own children opens a side panel.
    if (menuType === "flyout" && subs.length > 0) {
      return (
        <div className="navbar-flyout-item" key={child.id}>
          <a
            href="#"
            onClick={(e) => {
              onLinkClick(e, child.linkedPageId);
              setIsOpen(false);
            }}
          >
            {child.label}
            <span className="navbar-flyout-arrow">›</span>
          </a>
          <div className="navbar-flyout-sub">{subs.map(childLink)}</div>
        </div>
      );
    }

    return childLink(child);
  };

  return (
    <div
      className="navbar-dropdown"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <a
        href="#"
        className={`navbar-dropdown-trigger ${menuType === "tabs" ? "navbar-tab" : ""} ${activeClass}`}
        style={{ color: textColor }}
        onClick={(e) => {
          if (isPreviewMode) {
            e.preventDefault();
            e.stopPropagation();
            setIsOpen((prev) => !prev);
          } else {
            onLinkClick(e, link.linkedPageId);
          }
        }}
      >
        {link.label}
        <span className="navbar-dropdown-caret">▾</span>
      </a>

      {isOpen && (
        <div
          className={`navbar-dropdown-menu ${menuType === "mega" ? "is-mega" : ""} ${menuType === "tabs" ? "is-tabs" : ""
            }`}
        >
          {link.children!.map(renderChild)}
        </div>
      )}
    </div>
  );
}
// One mobile nav item. Plain link, or a tap-to-expand group for a dropdown.
function MobileNavItem({
  link,
  currentPageId,
  activeLinkStyle,
  onLinkClick,
}: {
  link: NavLink;
  currentPageId: number;
  activeLinkStyle: NavbarData["activeLinkStyle"];
  onLinkClick: (e: React.MouseEvent, linkedPageId: number | null) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const hasChildren = !!link.children && link.children.length > 0;

  const activeClass =
    link.linkedPageId === currentPageId ? `active active-${activeLinkStyle}` : "";

  if (!hasChildren) {
    return (
      <a href="#" className={activeClass} onClick={(e) => onLinkClick(e, link.linkedPageId)}>
        {link.label}
      </a>
    );
  }

  return (
    <div className="mobile-menu-group">
      <button
        type="button"
        className="mobile-menu-group-toggle"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
      >
        {link.label}
        <span className={`navbar-dropdown-caret ${isOpen ? "open" : ""}`}>▾</span>
      </button>

      {isOpen && (
        <div className="mobile-menu-submenu">
          {link.children!.map((child) => (
            <a
              key={child.id}
              href="#"
              className={child.linkedPageId === currentPageId ? `active active-${activeLinkStyle}` : ""}
              onClick={(e) => onLinkClick(e, child.linkedPageId)}
            >
              {child.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function Navbar({
  data,
  isSelected,
  onSelect,
  isPreviewMode,
  onNavigate,
  currentPageId,
  onUpdateItemPosition,
}: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const menuType: MenuType = data.menuType ?? "dropdown";

  useEffect(() => {
    setLogoError(false);
  }, [data.logoUrl]);

  function handleLinkClick(e: React.MouseEvent, linkedPageId: number | null) {
    if (isPreviewMode) {
      e.preventDefault();
      e.stopPropagation();
      onNavigate(linkedPageId);
    }
  }

  const buttonStyle = {
    padding: `${data.buttonPadding}px ${data.buttonPadding * 2}px`,
  };

  // If the button is set to open a page of this site, follow that instead
  // of the URL. Only Preview / the published site actually switch pages.
  const buttonOpensPage = data.buttonLinkedPageId != null;

  function handleButtonClick(e: React.MouseEvent) {
    if (!buttonOpensPage) {
      return;
    }

    e.preventDefault();

    if (isPreviewMode) {
      e.stopPropagation();
      onNavigate(data.buttonLinkedPageId ?? null);
    }
  }

  // Dragging is only ever offered in the editor canvas — a published or
  // previewed page always renders pieces fixed at their saved spot.
  const canDrag = !isPreviewMode && !!onUpdateItemPosition;

  function renderPiece(key: NavbarItemKey) {
    const position = getPosition(data, key);

    const content =
      key === "logo" ? (
        <span className="navbar-logo">
          {data.logoUrl && !logoError ? (
            <img
              src={resolveMediaUrl(data.logoUrl)}
              alt={data.logoText}
              className="navbar-logo-img"
              style={{ height: `${data.logoHeight}px` }}
              onError={() => setLogoError(true)}
            />
          ) : (
            data.logoText
          )}
        </span>
      ) : key === "links" ? (
        <div className="navbar-links" style={{ gap: `${data.linkSpacing}px` }}>
          {data.links.map((link) => (
            <DesktopNavItem
              key={link.id}
              link={link}
              currentPageId={currentPageId}
              activeLinkStyle={data.activeLinkStyle}
              textColor={data.textColor}
              isPreviewMode={isPreviewMode}
              onLinkClick={handleLinkClick}
              menuType={menuType}
            />
          ))}
        </div>
      ) : (
        <a
          href={buttonOpensPage ? "#" : data.buttonUrl}
          className="navbar-button"
          style={buttonStyle}
          onClick={handleButtonClick}
        >
          {data.buttonText}
        </a>
      );

    return (
      <DraggableBarItem
        key={key}
        xPercent={position.xPercent}
        yPercent={position.yPercent}
        enabled={canDrag}
        onPositionChange={(x, y) => onUpdateItemPosition?.(key, x, y)}
        onSelect={onSelect}
        className={`navbar-item-${key}`}
      >
        {content}
      </DraggableBarItem>
    );
  }

  return (
    <div
      // className={`navbar-wrapper ${isSelected && !isPreviewMode ? "selected" : ""}`}
      className={`navbar-wrapper menu-${menuType} ${isSelected && !isPreviewMode ? "selected" : ""}`}
      onClick={isPreviewMode ? undefined : onSelect}
    >
      {isSelected && !isPreviewMode && <span className="selected-label">Navbar</span>}

      <nav
        className="navbar navbar-freeform"
        style={{
          backgroundColor: data.backgroundColor,
          color: data.textColor,
          fontSize: `${data.fontSize}px`,
          fontWeight: data.fontWeight,
          height: `${data.height}px`,
        }}
      >
        {(["logo", "links", "button"] as NavbarItemKey[]).map(renderPiece)}

        <button
          className="hamburger-btn"
          onClick={(e) => {
            e.stopPropagation();
            setIsMenuOpen((prev) => !prev);
          }}
        >
          ☰
        </button>
      </nav>

      {isMenuOpen && (
        <div className="mobile-menu">
          {data.links.map((link) => (
            <MobileNavItem
              key={link.id}
              link={link}
              currentPageId={currentPageId}
              activeLinkStyle={data.activeLinkStyle}
              onLinkClick={handleLinkClick}
            />
          ))}
          <a
            href={buttonOpensPage ? "#" : data.buttonUrl}
            className="navbar-button"
            style={buttonStyle}
            onClick={handleButtonClick}
          >
            {data.buttonText}
          </a>
        </div>
      )}
    </div>
  );
}

export default Navbar;