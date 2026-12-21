import type { MouseEvent as ReactMouseEvent, ReactNode } from "react";
import type { FooterData, FooterItemKey, FooterLink, ItemPosition } from "../../types/website.types";
import { getKnownSocialIcon } from "./socialIcons";
import DraggableBarItem from "../common/DraggableBarItem";
import Icon from "../common/Icon";
import "./Footer.css";
import { resolveMediaUrl } from "../../../../config/mediaUrl";

type FooterProps = {
  data: FooterData;
  isSelected: boolean;
  onSelect: () => void;
  isPreviewMode: boolean;
  dropArea?: ReactNode;
  // Only passed in the editor canvas — see NavbarProps.onUpdateItemPosition.
  onUpdateItemPosition?: (key: FooterItemKey, xPercent: number, yPercent: number) => void;
  // Lets footer links open another page of the site (Preview / published site).
  onNavigate?: (pageId: number | null) => void;
};

const DEFAULT_MAIN_HEIGHT = 300;

// Where each block starts until the user drags it (x = left edge %, y = vertical centre %).
const DEFAULT_POSITIONS: Record<FooterItemKey, ItemPosition> = {
  brand: { xPercent: 4, yPercent: 24 },
  about: { xPercent: 4, yPercent: 66 },
  links: { xPercent: 28, yPercent: 50 },
  socials: { xPercent: 76, yPercent: 20 },
  contact: { xPercent: 76, yPercent: 58 },
};

function getPosition(data: FooterData, key: FooterItemKey): ItemPosition {
  return data.positions?.[key] ?? DEFAULT_POSITIONS[key];
}

function Footer({ data, isSelected, onSelect, isPreviewMode, onUpdateItemPosition, onNavigate, dropArea }: FooterProps) {
  const canDrag = !isPreviewMode && !!onUpdateItemPosition;
  const mainHeight = data.mainHeight ?? DEFAULT_MAIN_HEIGHT;

  function scrollToTop() {
    if (!isPreviewMode) return;
    document.querySelector(".preview-wrapper")?.scrollTo({ top: 0, behavior: "smooth" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleLinkClick(e: ReactMouseEvent, link: FooterLink) {
    if (!isPreviewMode) {
      e.preventDefault();
      return;
    }

    e.stopPropagation();

    if (link.linkedPageId !== null && link.linkedPageId !== undefined && onNavigate) {
      e.preventDefault();
      onNavigate(link.linkedPageId);
      document.querySelector(".preview-wrapper")?.scrollTo({ top: 0 });
      window.scrollTo({ top: 0 });
    } else if (!link.url) {
      e.preventDefault();
    }
  }

  function renderLink(link: FooterLink) {
    const external = (link.linkedPageId === null || link.linkedPageId === undefined) && !!link.url;

    return (
      <a
        key={link.id}
        href={link.url || "#"}
        onClick={(e) => handleLinkClick(e, link)}
        target={isPreviewMode && external ? "_blank" : undefined}
        rel={isPreviewMode && external ? "noopener noreferrer" : undefined}
      >
        {link.label}
      </a>
    );
  }

  function renderBlockContent(key: FooterItemKey) {
    if (key === "brand") {
      if (!data.logoText && !data.logoUrl && !data.tagline) {
        return null;
      }

      return (
        <div className="footer-brand">
          <div className="footer-brand-logo">
            {data.logoUrl ? (
              <img src={resolveMediaUrl(data.logoUrl)} alt={data.logoText || "Logo"} />
            ) : (
              <span>{data.logoText}</span>
            )}
          </div>
          {data.tagline && <p className="footer-tagline">{data.tagline}</p>}
        </div>
      );
    }

    if (key === "links") {
      const columns = data.columns ?? [];

      if (columns.length === 0) {
        return null;
      }

      return (
        <div className="footer-link-columns">
          {columns.map((column) => (
            <div className="footer-link-column" key={column.id}>
              <h4>{column.title}</h4>
              <ul>
                {column.links.map((link) => (
                  <li key={link.id}>{renderLink(link)}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );
    }

    if (key === "contact") {
      if (!data.address && !data.phone && !data.email) {
        return null;
      }

      return (
        <div className="footer-contact">
          {data.address && (
            <div className="footer-contact-row">
              <span className="footer-icon"><Icon name="MapPin" size={16} /></span>
              <span>{data.address}</span>
            </div>
          )}
          {data.phone && (
            <div className="footer-contact-row">
              <span className="footer-icon"><Icon name="Phone" size={16} /></span>
              <span>{data.phone}</span>
            </div>
          )}
          {data.email && (
            <div className="footer-contact-row">
              <span className="footer-icon"><Icon name="Mail" size={16} /></span>
              <span>{data.email}</span>
            </div>
          )}
        </div>
      );
    }

    if (key === "about") {
      if (!data.description) {
        return null;
      }

      return (
        <div className="footer-about">
          <h4>About</h4>
          <p>{data.description}</p>
        </div>
      );
    }
    if (data.socialLinks.length === 0) {
      return null;
    }

    return (
      <div className="footer-socials-block">
        {data.socialsHeading && <h4 className="footer-heading">{data.socialsHeading}</h4>}

        <div className="footer-socials">
          {data.socialLinks.map((link) => {
            const knownIcon = getKnownSocialIcon(link.name);
            const fallbackText =
              link.icon.trim().charAt(0).toUpperCase() ||
              link.name.trim().charAt(0).toUpperCase() ||
              "?";

            return (
              <a
                key={link.id}
                href={link.url || "#"}
                className="footer-social-icon"
                title={link.name}
                target={isPreviewMode ? "_blank" : undefined}
                rel={isPreviewMode ? "noopener noreferrer" : undefined}
                onClick={(e) => {
                  if (!isPreviewMode) e.preventDefault();
                }}
              >
                {knownIcon ?? fallbackText}
              </a>
            );
          })}
        </div>
      </div>
    );
  }

  function renderBlock(key: FooterItemKey) {
    if (data.hiddenSections?.includes(key)) {
      return null;
    }

    const content = renderBlockContent(key);

    // Nothing to show (e.g. no social links yet) — skip the drag target
    // entirely instead of leaving an empty draggable box behind.
    if (content === null) {
      return null;
    }

    const position = getPosition(data, key);

    return (
      <DraggableBarItem
        key={key}
        xPercent={position.xPercent}
        yPercent={position.yPercent}
        enabled={canDrag}
        onPositionChange={(x, y) => onUpdateItemPosition?.(key, x, y)}
        onSelect={onSelect}
        className={`footer-item-${key}`}
      >
        {content}
      </DraggableBarItem>
    );
  }

  const legalLinks = data.legalLinks ?? [];

  return (
    <div
      className={`footer-wrapper ${isSelected && !isPreviewMode ? "selected" : ""}`}
      onClick={isPreviewMode ? undefined : onSelect}
    >
      {isSelected && !isPreviewMode && <span className="selected-label">Footer</span>}

      <footer
        className="site-footer"
        style={{
          backgroundColor: data.backgroundColor,
          color: data.textColor,
          fontSize: `${data.fontSize}px`,
        }}
      >
        <div
          className="footer-main footer-main-freeform"
          style={{ padding: `${data.padding}px`, height: `${mainHeight}px` }}
        >
          {(["brand", "about", "links", "socials", "contact"] as FooterItemKey[]).map(renderBlock)}
        </div>
        {dropArea && (
          <div className="footer-drop-area" onClick={(e) => e.stopPropagation()}>
            {dropArea}
          </div>
        )}
        {!data.hiddenSections?.includes("bottom") &&
          (data.copyrightText || legalLinks.length > 0) && (
            <div className="footer-bottom-bar">
              <span>{data.copyrightText}</span>
              {legalLinks.length > 0 && (
                <div className="footer-bottom-links">
                  {legalLinks.map((link) => renderLink(link))}
                </div>
              )}
            </div>
          )}
      </footer>

      {data.showBackToTop && (
        <button
          type="button"
          className="footer-back-to-top"
          aria-label="Back to top"
          onClick={(e) => {
            e.stopPropagation();
            scrollToTop();
          }}
        >
          ↑
        </button>
      )}
    </div>
  );
}

export default Footer;