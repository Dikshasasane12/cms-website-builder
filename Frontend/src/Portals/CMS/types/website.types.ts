export type ComponentType =
  | 'Section'
  | 'Text'
  | 'Image'
  | 'Button'
  | 'Container'
  | 'Form'
  | 'Carousel'
  | 'Search'
  | 'LogoTicker'
  | 'TextTicker'
  | 'Icon'
  | 'Card'
  | 'CardGrid'
  | 'IconLabel'
  | 'Element'
  | 'LocationMap'
  | 'Link'
  | 'Table'
  | 'Video'
  | 'Audio'
  | 'Faq'
  | 'Counter';

export type FormFieldType = 'text' | 'email' | 'phone' | 'textarea';

export type FormField = {
  id: string;
  label: string;
  type: FormFieldType;
  required: boolean;
};

export interface WebsiteComponent {
  id: string;
  type: ComponentType;
  content: Record<string, any>;
  style: Record<string, any>;
  settings?: Record<string, any>;
  children?: WebsiteComponent[];
}

export type NavLink = {
  id: number;
  label: string;
  linkedPageId: number | null;
  children?: NavLink[];
};

export type Page = {
  id: number;
  name: string;
  components: WebsiteComponent[];
};

// The three movable pieces of the navbar.
export type NavbarItemKey = "logo" | "links" | "button";

// A free-drag position: top-left anchor as a % of the bar's width/height.
export type ItemPosition = { xPercent: number; yPercent: number };
export type MenuType = "dropdown" | "mega" | "flyout" | "hamburger" | "tabs";
export type NavbarData = {

  logoText: string;
  logoUrl: string;
  logoPosition: "left" | "center";
  logoHeight: number;
  links: NavLink[];
  activeLinkStyle: "underline" | "pill" | "border";
  buttonText: string;
  buttonUrl: string;
  // When set, the navbar button opens this page of the site instead of buttonUrl.
  buttonLinkedPageId?: number | null;
  buttonPadding: number;
  backgroundColor: string;
  textColor: string;
  fontSize: number;
  fontWeight: number;
  height: number;
  linkSpacing: number;
  padding: number;
  order?: NavbarItemKey[];
  positions?: Partial<Record<NavbarItemKey, ItemPosition>>;
  menuType?: MenuType; // missing = "dropdown" (old sites keep working)
};

export type SocialLink = {
  id: number;
  name: string;
  url: string;
  icon: string;
};

export type FooterLink = {
  id: number;
  label: string;
  linkedPageId: number | null; // a page of this site, or null to use `url`
  url: string;
};

export type FooterColumn = {
  id: number;
  title: string;
  links: FooterLink[];
};

export type FooterItemKey = "contact" | "about" | "socials" | "brand" | "links";

export type FooterData = {
  description: string;
  address: string;
  phone: string;
  email: string;
  copyrightText: string;
  socialLinks: SocialLink[];
  backgroundColor: string;
  textColor: string;
  fontSize: number;
  padding: number;
  order?: FooterItemKey[];
  positions?: Partial<Record<FooterItemKey, ItemPosition>>;
  // Height (px) of the draggable top area. Only used once `positions` is
  // set — before that the area sizes itself to its content as usual.
  mainHeight?: number;
  logoText?: string;
  logoUrl?: string;
  tagline?: string;
  socialsHeading?: string;
  columns?: FooterColumn[];
  legalLinks?: FooterLink[];
  showBackToTop?: boolean;
  hiddenSections?: Array<FooterItemKey | "bottom">;
  section?: WebsiteComponent;
};

export type WebsiteContent = {
  navbar: NavbarData;
  footer: FooterData;
  isNavbarAdded: boolean;
  isFooterAdded: boolean;
  pages: Page[];
  currentPageId: number;
};

export type CarouselSlide = {
  id: string;
  src: string;
  alt: string;
};

export type LogoItem = {
  id: string;
  src: string;
  alt: string;
};