import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { SECTION_TEMPLATES } from '../templates/sectionTemplates';
import { getElementDefaults } from '../utils/elementLibrary';
import type { TemplateSpec } from '../templates/templateTypes';

import type {
  ComponentType,
  WebsiteComponent,
  Page,
} from '../types/website.types';

interface BuilderState {
  pages: Page[];
  currentPageId: number;
  selectedComponentId: string | null;
  footerSection: WebsiteComponent;                          //  new
  setFooterSection: (section: WebsiteComponent) => void;
  // Adds a section built from a saved/default template spec.
  addSectionFromSpec: (spec: TemplateSpec) => void;

  addPage: (name: string) => void;
  selectPage: (id: number) => void;
  renamePage: (id: number, name: string) => void;
  // Last remaining page can't be deleted. If the open page is deleted, a neighbour opens.
  deletePage: (id: number) => void;
  reorderPages: (oldIndex: number, newIndex: number) => void;

  addSection: () => void;

  // Adds a ready-made section layout (see templates/sectionTemplates.ts)
  // to the end of the current page.
  addSectionFromTemplate: (templateId: string) => void;

  addComponentToSection: (
    sectionId: string,
    type: Exclude<ComponentType, 'Section'>,
    xPercent?: number,
    yPercent?: number,
    elementId?: string
  ) => void;

  selectComponent: (
    id: string | null
  ) => void;

  // Shift+click multi-selection (used for grouping)
  multiSelectIds: string[];
  toggleMultiSelect: (id: string) => void;

  // Moves several components at once (one store update)
  moveComponents: (
    moves: { id: string; xPercent: number; yPercent: number }[]
  ) => void;

  // A group = components in one section sharing settings.groupId
  groupSelected: () => void;
  ungroupSelected: () => void;

  updateComponentContent: (
    id: string,
    content: Record<string, any>
  ) => void;

  updateComponentStyle: (
    id: string,
    style: Record<string, any>
  ) => void;

  deleteComponent: (
    id: string
  ) => void;

  duplicateComponent: (
    id: string
  ) => void;

  reorderSections: (
    oldIndex: number,
    newIndex: number
  ) => void;

  fitSectionToContent: (
    sectionId: string
  ) => void;

  growSectionToFit: (
    sectionId: string
  ) => void;

  snapGuideX: number | null;

  snapGuideY: number | null;

  snapGuideSectionId: string | null;

  setSnapGuides: (
    x: number | null,
    y: number | null,
    sectionId: string | null
  ) => void;

  clearAll: () => void;

  loadWebsite: (pages: Page[], currentPageId: number) => void;
}

{/*export function selectCurrentPageComponents(
  state: BuilderState
): WebsiteComponent[] {
  const page = state.pages.find(
    (p) => p.id === state.currentPageId
  );
  return page ? page.components : [];
} */}
export const FOOTER_SECTION_ID = 'footer-section';

export function createFooterSection(): WebsiteComponent {
  return {
    id: FOOTER_SECTION_ID,
    type: 'Section',
    content: {},
    style: { backgroundColor: 'transparent', padding: 0, canvasHeight: 220 },
    children: [],
  };
}

let cache: {
  page?: WebsiteComponent[];
  footer?: WebsiteComponent;
  all: WebsiteComponent[];
} = { all: [] };

// Page sections plus the footer section
export function selectCurrentPageComponents(
  state: BuilderState
): WebsiteComponent[] {
  const page = state.pages.find(
    (p) => p.id === state.currentPageId
  )?.components;

  if (cache.page !== page || cache.footer !== state.footerSection) {
    cache = {
      page,
      footer: state.footerSection,
      all: [...(page ?? []), state.footerSection],
    };
  }

  return cache.all;
}

const NO_IDS: string[] = [];

// The Shift+click selection, valid only while it includes the selected component.
export function getActiveMultiIds(
  state: Pick<BuilderState, 'multiSelectIds' | 'selectedComponentId'>
): string[] {
  return state.multiSelectIds.length >= 2 &&
    state.selectedComponentId !== null &&
    state.multiSelectIds.includes(state.selectedComponentId)
    ? state.multiSelectIds
    : NO_IDS;
}

// Group id of the currently selected component (or null).
export function selectSelectedGroupId(state: BuilderState): string | null {
  const id = state.selectedComponentId;
  if (!id) return null;

  for (const section of selectCurrentPageComponents(state)) {
    const child = (section.children ?? []).find((c) => c.id === id);
    if (child) return child.settings?.groupId ?? null;
  }

  return null;
}

// What the Group / Ungroup button should do right now.
export function selectGroupAction(
  state: BuilderState
): 'group' | 'ungroup' | 'none' {
  const multi = getActiveMultiIds(state);
  const ids = multi.length
    ? multi
    : state.selectedComponentId
      ? [state.selectedComponentId]
      : [];

  const children = selectCurrentPageComponents(state).flatMap(
    (section) => section.children ?? []
  );
  const picked = children.filter((c) => ids.includes(c.id));

  if (picked.length === 0) return 'none';

  const groupIds = new Set(picked.map((c) => c.settings?.groupId ?? null));

  // everything selected already belongs to one group -> offer Ungroup
  if (groupIds.size === 1 && !groupIds.has(null)) return 'ungroup';

  return picked.length >= 2 ? 'group' : 'none';
}
function editBoth(
  state: BuilderState,
  updater: (components: WebsiteComponent[]) => WebsiteComponent[]
) {
  return {
    pages: withCurrentPageComponents(state, updater),
    footerSection: updater([state.footerSection])[0] ?? state.footerSection,
  };
}
function withCurrentPageComponents(
  state: BuilderState,
  updater: (components: WebsiteComponent[]) => WebsiteComponent[]
): Page[] {
  return state.pages.map((page) =>
    page.id === state.currentPageId
      ? { ...page, components: updater(page.components) }
      : page
  );
}


const CARD_STYLE_DEFAULTS = {
  layout: 'stacked',
  textAlign: 'center',
  iconSize: 28,
  iconShape: 'rounded',
  iconColor: '#ffffff',
  iconBg: '#6366f1',
  titleColor: '#111827',
  titleSize: 16,
  textColor: '#4b5563',
  textSize: 13,
  linkColor: '#2563eb',
  backgroundColor: '#ffffff',
  borderWidth: 1,
  borderColor: '#e5e7eb',
  borderRadius: 12,
  padding: 16,
  innerGap: 10,
  boxShadow: 'sm',
  opacity: 100,
};

function createDefaultComponent(
  type: ComponentType,
  elementId?: string
): WebsiteComponent {
  if (type === 'Audio') {
    return {
      id: uuidv4(),
      type: 'Audio',
      content: { src: '', title: '', controls: true, autoplay: false, loop: false, muted: false },
      style: {
        xPercent: 5, yPercent: 5, widthPercent: 40, heightPercent: 14,
        bgColor: '#f3f4f6', borderRadius: 12, borderWidth: 0, borderColor: '#d1d5db',
        boxShadow: 'none', opacity: 100,
      },
    };
  }
  if (type === 'Video') {
    return {
      id: uuidv4(),
      type: 'Video',
      content: { src: '', poster: '', controls: true, autoplay: false, loop: false, muted: false },
      style: {
        xPercent: 5, yPercent: 5, widthPercent: 45, heightPercent: 45,
        objectFit: 'cover', borderRadius: 8, borderWidth: 0, borderColor: '#d1d5db',
        boxShadow: 'none', opacity: 100,
      },
    };
  }
  if (type === 'Counter') {
    return {
      id: uuidv4(),
      type: 'Counter',
      content: {
        animate: true,
        duration: 2000,
        decimals: 0,
        separator: true,
        items: [
          { id: uuidv4(), value: 500, prefix: '', suffix: '+', label: 'Happy Clients' },
          { id: uuidv4(), value: 120, prefix: '', suffix: '+', label: 'Projects Done' },
          { id: uuidv4(), value: 15, prefix: '', suffix: '', label: 'Years Experience' },
          { id: uuidv4(), value: 98, prefix: '', suffix: '%', label: 'Satisfaction' },
        ],
      },
      style: {
        xPercent: 5, yPercent: 5, widthPercent: 80, heightPercent: 22,
        cards: true, columns: 4, gap: 16, textAlign: 'center',
        numberSize: 40, labelSize: 14,
        numberColor: '#4f46e5', labelColor: '#4b5563',
        backgroundColor: '#ffffff', borderColor: '#e5e7eb', borderWidth: 1,
        borderRadius: 12, padding: 20, boxShadow: 'none', opacity: 100,
      },
    };
  }
  if (type === 'Faq') {
    return {
      id: uuidv4(),
      type: 'Faq',
      content: {
        allowMultiple: false,
        firstOpen: true,
        items: [
          { id: uuidv4(), question: 'What is your return policy?', answer: 'You can return any product within 30 days of purchase.' },
          { id: uuidv4(), question: 'How long does delivery take?', answer: 'Delivery usually takes 3 to 5 working days.' },
          { id: uuidv4(), question: 'How can I contact support?', answer: 'Write to us or call us anytime during working hours.' },
        ],
      },
      style: {
        xPercent: 5, yPercent: 5, widthPercent: 60, heightPercent: 50,
        layout: 'cards', iconStyle: 'plus', gap: 10,
        questionColor: '#111827', answerColor: '#4b5563', accentColor: '#4f46e5',
        backgroundColor: '#ffffff', borderColor: '#e5e7eb', borderWidth: 1,
        borderRadius: 10, padding: 16, questionSize: 16, answerSize: 14,
        boxShadow: 'none', opacity: 100,
      },
    };
  }
  if (type === 'Table') {
    return {
      id: uuidv4(),
      type: 'Table',
      content: {
        showHeader: true,
        rows: [
          ['Name', 'Role', 'City'],
          ['Row 1', 'Value', 'Value'],
          ['Row 2', 'Value', 'Value'],
          ['Row 3', 'Value', 'Value'],
        ],
      },
      style: {
        xPercent: 5, yPercent: 5, widthPercent: 50, heightPercent: 35,
        headerBg: '#2563eb', headerColor: '#ffffff',
        rowBg: '#ffffff', altRowBg: '#f3f4f6', striped: true,
        textColor: '#111827', borderColor: '#d1d5db', borderWidth: 1,
        fontSize: 14, cellPadding: 10, textAlign: 'left',
        borderRadius: 8, opacity: 100,
      },
    };
  }
  if (type === 'Link') {
    return {
      id: uuidv4(),
      type: 'Link',
      content: {
        text: 'Learn More',
        showArrow: true,
        linkType: 'none',
        link: '',
        linkedPageId: null,
        newTab: true,
      },
      style: {
        xPercent: 5, yPercent: 5, widthPercent: 16, heightPercent: 8,
        fontSize: 16, fontWeight: '600',
        color: '#2563eb', hoverColor: '#1d4ed8',
        underline: 'hover', textAlign: 'left',
        padding: 0, opacity: 100,
      },
    };
  }

  if (type === 'LocationMap') {
    return {
      id: uuidv4(),
      type: 'LocationMap',
      content: {
        address: 'Alpha FinSoft Pvt Ltd, Mumbai, Maharashtra',
        label: 'Alpha FinSoft Pvt Ltd',
        title: 'Find Us on Map',
        buttonLabel: 'Get Directions',
        provider: 'google',
        zoom: 15,
        showTitle: true,
        showLabel: true,
        showButton: true,
      },
      style: {
        xPercent: 5, yPercent: 5, widthPercent: 38, heightPercent: 90,
        accentColor: '#2563eb', backgroundColor: '#f3f8ff', borderColor: '#e2ebf7',
        borderWidth: 1, borderRadius: 16, mapRadius: 12, padding: 20,
        boxShadow: 'none', opacity: 100,
      },
    };
  }

  if (type === 'Element') {
    const id = elementId ?? 'shape-rectangle';
    return {
      id: uuidv4(),
      type: 'Element',
      content: { elementId: id },
      style: getElementDefaults(id).style,
    };
  }

  if (type === 'Section') {
    return {
      id: uuidv4(),
      type: 'Section',
      content: {},
      style: {
        backgroundColor: '#ffffff',
        padding: 20,
        canvasHeight: 400,
      },
      children: [],
    };
  }

  if (type === 'Text') {
    return {
      id: uuidv4(),
      type: 'Text',
      content: {
        text: 'Hello World',
      },
      style: {
        xPercent: 5,
        yPercent: 5,
        widthPercent: 40,
        heightPercent: 15,
        fontSize: 24,
        color: '#111827',
        fontWeight: '400',
        fontStyle: 'normal',
        textDecoration: 'none',
        letterSpacing: 0,
        lineHeight: 1.4,
        textAlign: 'left',
        listStyle: 'none',
        backgroundColor: 'transparent',
        padding: 10,
        opacity: 100,
        animation: 'none',
        animationDuration: 600,
        animationDelay: 0,
      },
    };
  }

  if (type === 'Button') {
    return {
      id: uuidv4(),
      type: 'Button',
      content: {
        label: 'Click Me',
      },
      style: {
        xPercent: 5,
        yPercent: 60,
        widthPercent: 25,
        heightPercent: 10,
        backgroundColor: '#2563eb',
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
        borderRadius: 6,
        padding: 12,
        opacity: 100,
        boxShadow: 'none',
        hoverEffect: 'none',
        transitionDuration: 200,
        animation: 'none',
        animationDuration: 600,
        animationDelay: 0,
      },
    };
  }

  if (type === 'Container') {
    return {
      id: uuidv4(),
      type: 'Container',
      content: {},
      style: {
        xPercent: 5,
        yPercent: 5,
        widthPercent: 40,
        heightPercent: 30,
        backgroundColor: '#f3f4f6',
        borderWidth: 1,
        borderColor: '#d1d5db',
        borderRadius: 8,
        padding: 16,
        opacity: 100,
        boxShadow: 'none',
        transitionDuration: 0,
        animation: 'none',
        animationDuration: 600,
        animationDelay: 0,
      },
    };
  }

  if (type === 'Form') {
    return {
      id: uuidv4(),
      type: 'Form',
      content: {
        title: 'Contact Us',
        submitButtonText: 'Send Message',
        fields: [
          { id: uuidv4(), label: 'Name', type: 'text', required: true },
          { id: uuidv4(), label: 'Email', type: 'email', required: true },
          { id: uuidv4(), label: 'Message', type: 'textarea', required: false },
        ],
      },
      style: {
        xPercent: 5,
        yPercent: 5,
        widthPercent: 40,
        heightPercent: 50,
        fieldLayout: 'stacked',
        fieldGap: 12,
        fontSize: 14,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#d1d5db',
        borderRadius: 8,
        padding: 20,
        labelColor: '#111827',
        inputBackgroundColor: '#ffffff',
        inputBorderColor: '#d1d5db',
        inputTextColor: '#111827',
        buttonBackgroundColor: '#2563eb',
        buttonTextColor: '#ffffff',
        opacity: 100,
        boxShadow: 'none',
        animation: 'none',
        animationDuration: 600,
        animationDelay: 0,
      },
    };
  }

  if (type === 'Search') {
    return {
      id: uuidv4(),
      type: 'Search',
      content: {
        placeholder: 'Search this site...',
        buttonText: 'Search',
        showButton: true,
        noResultsText: 'No results found',
      },
      style: {
        xPercent: 5, yPercent: 5, widthPercent: 40, heightPercent: 12,
        backgroundColor: '#ffffff', textColor: '#111827',
        borderColor: '#d1d5db', borderWidth: 1, borderRadius: 24, fontSize: 14,
        buttonBackgroundColor: '#2563eb', buttonTextColor: '#ffffff',
        opacity: 100, boxShadow: 'none',
        animation: 'none', animationDuration: 600, animationDelay: 0,
      },
    };
  }

  if (type === 'Carousel') {
    return {
      id: uuidv4(),
      type: 'Carousel',
      content: {
        slides: [
          { id: uuidv4(), src: '', alt: 'Slide 1' },
          { id: uuidv4(), src: '', alt: 'Slide 2' },
          { id: uuidv4(), src: '', alt: 'Slide 3' },
        ],
      },
      style: {
        xPercent: 5,
        yPercent: 5,
        widthPercent: 60,
        heightPercent: 60,
        carouselType: 'slide',
        autoplay: true,
        interval: 3000,
        transitionDuration: 500,
        objectFit: 'cover',
        borderRadius: 8,
        opacity: 100,
        boxShadow: 'none',
        animation: 'none',
        animationDuration: 600,
        animationDelay: 0,
      },
    };
  }

  if (type === 'LogoTicker') {
    return {
      id: uuidv4(),
      type: 'LogoTicker',
      content: {
        logos: [
          { id: uuidv4(), src: '', alt: 'Logo 1' },
          { id: uuidv4(), src: '', alt: 'Logo 2' },
          { id: uuidv4(), src: '', alt: 'Logo 3' },
          { id: uuidv4(), src: '', alt: 'Logo 4' },
        ],
      },
      style: {
        xPercent: 5,
        yPercent: 5,
        widthPercent: 90,
        heightPercent: 15,
        speed: 20,
        direction: 'left',
        gap: 48,
        logoHeight: 40,
        backgroundColor: '#ffffff',
        pauseOnHover: true,
        opacity: 100,
        boxShadow: 'none',
      },
    };
  }

  if (type === 'TextTicker') {
    return {
      id: uuidv4(),
      type: 'TextTicker',
      content: {
        text: 'Your announcement goes here — edit this in the properties panel.',
      },
      style: {
        xPercent: 5,
        yPercent: 5,
        widthPercent: 90,
        heightPercent: 10,
        speed: 15,
        direction: 'left',
        gap: 60,
        fontSize: 16,
        fontWeight: 600,
        textColor: '#ffffff',
        backgroundColor: '#111827',
        pauseOnHover: true,
        opacity: 100,
        boxShadow: 'none',
      },
    };
  }

  if (type === 'Icon') {
    return {
      id: uuidv4(),
      type: 'Icon',
      content: { iconName: 'Rocket', linkType: 'none', link: '' },
      style: {
        xPercent: 5, yPercent: 5, widthPercent: 12, heightPercent: 15,
        iconSize: 32, iconColor: '#ffffff', iconBg: '#2563eb', iconShape: 'circle',
        boxShadow: 'none', opacity: 100,
      },
    };
  }

  if (type === 'Card') {
    return {
      id: uuidv4(),
      type: 'Card',
      content: {
        iconName: 'Layers',
        title: 'Card title',
        description: 'A short description of this product or service.',
        linkLabel: 'Learn More',
        linkType: 'none',
        link: '',
      },
      style: { xPercent: 5, yPercent: 5, widthPercent: 25, heightPercent: 40, ...CARD_STYLE_DEFAULTS },
    };
  }

  if (type === 'IconLabel') {
    return {
      id: uuidv4(),
      type: 'Card',
      content: { iconName: 'Landmark', title: 'Banking', description: '', linkLabel: '', linkType: 'none', link: '' },
      style: {
        xPercent: 5, yPercent: 5, widthPercent: 14, heightPercent: 22,
        ...CARD_STYLE_DEFAULTS,
        layout: 'iconLabel', iconShape: 'none', iconSize: 36, iconColor: '#1e40af',
        titleColor: '#1e40af', backgroundColor: 'transparent', borderWidth: 0,
        boxShadow: 'none', padding: 8,
      },
    };
  }

  if (type === 'CardGrid') {
    const mk = (iconName: string, title: string) => ({
      id: uuidv4(), iconName, title,
      description: 'A short description of this product or service.',
      linkLabel: 'Learn More', linkType: 'none', link: '',
    });
    return {
      id: uuidv4(),
      type: 'CardGrid',
      content: { items: [mk('Workflow', 'Card one'), mk('Cloud', 'Card two'), mk('Shield', 'Card three')] },
      style: {
        xPercent: 5, yPercent: 5, widthPercent: 90, heightPercent: 45,
        columns: 3, gap: 16, gridBackground: 'transparent',
        ...CARD_STYLE_DEFAULTS,
      },
    };
  }

  return {
    id: uuidv4(),
    type: 'Image',
    content: {
      src: '',
      alt: 'Website image',
    },
    style: {
      xPercent: 5,
      yPercent: 25,
      widthPercent: 40,
      heightPercent: 30,
      borderRadius: 8,
      objectFit: 'cover',
      opacity: 100,
      boxShadow: 'none',
      filter: 'none',
      hoverEffect: 'none',
      transitionDuration: 200,
      animation: 'none',
      animationDuration: 600,
      animationDelay: 0,
    },
  };
}

function cloneWithNewIds(
  component: WebsiteComponent,
  groupMap: Map<string, string> = new Map()
): WebsiteComponent {
  // grouped items stay grouped in the copy, but under a new group id
  const oldGroupId: string | undefined = component.settings?.groupId;
  if (oldGroupId && !groupMap.has(oldGroupId)) {
    groupMap.set(oldGroupId, uuidv4());
  }

  return {
    ...component,
    id: uuidv4(),
    content: {
      ...component.content,
    },
    settings: oldGroupId
      ? { ...component.settings, groupId: groupMap.get(oldGroupId) }
      : component.settings,
    style: {
      ...component.style,
      xPercent: Math.min((component.style.xPercent ?? 0) + 4, 90),
      yPercent: Math.min((component.style.yPercent ?? 0) + 4, 90),
    },
    children: component.children
      ? component.children.map((child) => cloneWithNewIds(child, groupMap))
      : component.children,
  };
}

function updateRecursive(
  components: WebsiteComponent[],
  id: string,
  updater: (component: WebsiteComponent) => WebsiteComponent
): WebsiteComponent[] {
  let changed = false;

  const next = components.map((component) => {
    if (component.id === id) {
      const updated = updater(component);
      if (updated !== component) {
        changed = true;
      }
      return updated;
    }

    if (component.children) {
      const newChildren = updateRecursive(component.children, id, updater);
      if (newChildren !== component.children) {
        changed = true;
        return { ...component, children: newChildren };
      }
    }

    return component;
  });

  return changed ? next : components;
}

function deleteRecursive(
  components: WebsiteComponent[],
  id: string
): WebsiteComponent[] {
  const hasMatch = components.some((component) => component.id === id);

  let childrenChanged = false;

  const mapped = components
    .filter((component) => component.id !== id)
    .map((component) => {
      if (!component.children) {
        return component;
      }

      const newChildren = deleteRecursive(component.children, id);

      if (newChildren === component.children) {
        return component;
      }

      childrenChanged = true;

      return {
        ...component,
        children: newChildren,
      };
    });

  return hasMatch || childrenChanged ? mapped : components;
}

function moveItem<T>(array: T[], oldIndex: number, newIndex: number): T[] {
  const copy = [...array];
  const [removed] = copy.splice(oldIndex, 1);
  copy.splice(newIndex, 0, removed);
  return copy;
}

function rescaleSectionHeight(
  section: WebsiteComponent,
  options: { onlyGrow: boolean }
): WebsiteComponent {
  const children = section.children ?? [];

  if (children.length === 0) {
    return section;
  }

  const maxBottomPercent = Math.max(
    ...children.map(
      (child) => (child.style.yPercent ?? 0) + (child.style.heightPercent ?? 0)
    )
  );

  if (options.onlyGrow && maxBottomPercent <= 100) {
    return section;
  }

  const oldHeight = section.style.canvasHeight;
  const newHeight = Math.max(150, (maxBottomPercent / 100) * oldHeight);
  const ratio = oldHeight / newHeight;

  const resizedChildren = children.map((child) => ({
    ...child,
    style: {
      ...child.style,
      yPercent: (child.style.yPercent ?? 0) * ratio,
      heightPercent: (child.style.heightPercent ?? 0) * ratio,
    },
  }));

  return {
    ...section,
    style: {
      ...section.style,
      canvasHeight: newHeight,
    },
    children: resizedChildren,
  };
}

function createDefaultPage(id: number, name: string): Page {
  return { id, name, components: [] };
}

export const useBuilderStore = create<BuilderState>()(
  persist(
    (set) => ({
      footerSection: createFooterSection(),
      setFooterSection: (section) => set({ footerSection: section }),
      pages: [createDefaultPage(1, 'Home')],
      currentPageId: 1,
      selectedComponentId: null,
      multiSelectIds: [],

      snapGuideX: null,
      snapGuideY: null,
      snapGuideSectionId: null,

      setSnapGuides: (x, y, sectionId) => {
        set({
          snapGuideX: x,
          snapGuideY: y,
          snapGuideSectionId: sectionId,
        });
      },

      addPage: (name) => {
        set((state) => {
          const newPage = createDefaultPage(Date.now(), name);
          return {
            pages: [...state.pages, newPage],
            currentPageId: newPage.id,
            selectedComponentId: null,
          };
        });
      },

      selectPage: (id) => {
        set({ currentPageId: id, selectedComponentId: null });
      },

      renamePage: (id, name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        set((state) => ({
          pages: state.pages.map((page) =>
            page.id === id ? { ...page, name: trimmed } : page
          ),
        }));
      },

      deletePage: (id) => {
        set((state) => {
          if (state.pages.length <= 1) return state;

          const index = state.pages.findIndex((page) => page.id === id);
          if (index === -1) return state;

          const pages = state.pages.filter((page) => page.id !== id);
          const wasOpen = state.currentPageId === id;

          return {
            pages,
            currentPageId: wasOpen
              ? pages[Math.min(index, pages.length - 1)].id
              : state.currentPageId,
            selectedComponentId: wasOpen ? null : state.selectedComponentId,
          };
        });
      },

      reorderPages: (oldIndex, newIndex) => {
        set((state) => {
          if (
            oldIndex === newIndex || oldIndex < 0 || newIndex < 0 ||
            oldIndex >= state.pages.length || newIndex >= state.pages.length
          ) return state;
          return { pages: moveItem(state.pages, oldIndex, newIndex) };
        });
      },

      addSection: () => {
        const newSection = createDefaultComponent('Section');

        set((state) => ({
          pages: withCurrentPageComponents(state, (components) => [
            ...components,
            newSection,
          ]),
          selectedComponentId: newSection.id,
        }));
      },

      addSectionFromTemplate: (templateId) => {
        const template = SECTION_TEMPLATES.find(
          (item) => item.id === templateId
        );

        if (!template) {
          return;
        }

        const section = createDefaultComponent('Section');

        section.style = {
          ...section.style,
          canvasHeight: template.canvasHeight,
        };

        // Each child starts from that component type's normal defaults,
        // then the template's own content/position/size is laid on top.
        section.children = template.children.map((spec) => {
          const base = createDefaultComponent(spec.type);

          return {
            ...base,
            content: { ...base.content, ...spec.content },
            style: { ...base.style, ...spec.style },
          };
        });

        set((state) => ({
          ...editBoth(state, (components) => [
            ...components,
            section,
          ]),
          selectedComponentId: section.id,
        }));
      },
      addSectionFromSpec: (spec) => {
        const section = createDefaultComponent('Section');

        section.style = {
          ...section.style,
          ...(spec.sectionStyle ?? {}),
          canvasHeight: spec.canvasHeight,
        };

        const groupMap = new Map<string, string>();
        const copy = (v: unknown) => JSON.parse(JSON.stringify(v ?? {}));

        section.children = spec.children.map((child) => {
          const base = createDefaultComponent(child.type, child.content?.elementId);
          const oldGroup: string | undefined = child.settings?.groupId;
          if (oldGroup && !groupMap.has(oldGroup)) groupMap.set(oldGroup, uuidv4());

          return {
            ...base,
            content: { ...base.content, ...copy(child.content) },
            style: { ...base.style, ...copy(child.style) },
            settings: oldGroup
              ? { ...child.settings, groupId: groupMap.get(oldGroup) }
              : child.settings,
          };
        });

        set((state) => ({
          ...editBoth(state, (components) => [...components, section]),
          selectedComponentId: section.id,
        }));
      },

      addComponentToSection: (sectionId, type, xPercent, yPercent, elementId) => {
        const newComponent = createDefaultComponent(type, elementId);

        if (xPercent !== undefined) {
          newComponent.style.xPercent = Math.max(
            0,
            Math.min(xPercent, 100 - newComponent.style.widthPercent)
          );
        }

        if (yPercent !== undefined) {
          newComponent.style.yPercent = Math.max(
            0,
            Math.min(yPercent, 100 - newComponent.style.heightPercent)
          );
        }

        set((state) => ({
          ...editBoth(state, (components) =>
            updateRecursive(components, sectionId, (section) => ({
              ...section,
              children: [...(section.children ?? []), newComponent],
            }))
          ),
          selectedComponentId: newComponent.id,
        }));
      },

      selectComponent: (id) => {
        set({ selectedComponentId: id, multiSelectIds: [] });
      },

      toggleMultiSelect: (id) => {
        set((state) => {
          const all = selectCurrentPageComponents(state).flatMap((section) =>
            (section.children ?? []).map((c) => ({ c, sectionId: section.id }))
          );

          const target = all.find((x) => x.c.id === id);
          if (!target) return state; // sections can't be multi-selected

          const sectionOf = (cid: string) =>
            all.find((x) => x.c.id === cid)?.sectionId;

          // clicking one member of a group picks the whole group
          const withGroup = (cid: string): string[] => {
            const gid = all.find((x) => x.c.id === cid)?.c.settings?.groupId;
            return gid
              ? all
                .filter(
                  (x) =>
                    x.sectionId === target.sectionId &&
                    x.c.settings?.groupId === gid
                )
                .map((x) => x.c.id)
              : [cid];
          };

          // start from the current multi-selection, or the selected component
          let ids = getActiveMultiIds(state);
          if (
            ids.length === 0 &&
            state.selectedComponentId &&
            sectionOf(state.selectedComponentId) === target.sectionId
          ) {
            ids = withGroup(state.selectedComponentId);
          }

          // one section at a time
          ids = ids.filter((cid) => sectionOf(cid) === target.sectionId);

          const members = withGroup(id);
          const next = ids.includes(id)
            ? ids.filter((x) => !members.includes(x))
            : [...ids, ...members.filter((x) => !ids.includes(x))];

          return {
            multiSelectIds: next,
            selectedComponentId: next.includes(id)
              ? id
              : (next[next.length - 1] ?? null),
          };
        });
      },

      moveComponents: (moves) => {
        set((state) => {
          const byId = new Map(moves.map((m) => [m.id, m]));

          const walk = (list: WebsiteComponent[]): WebsiteComponent[] =>
            list.map((c) => {
              const m = byId.get(c.id);
              if (m) {
                return {
                  ...c,
                  style: {
                    ...c.style,
                    xPercent: m.xPercent,
                    yPercent: m.yPercent,
                  },
                };
              }
              return c.children ? { ...c, children: walk(c.children) } : c;
            });

          return editBoth(state, walk);
        });
      },

      groupSelected: () => {
        set((state) => {
          const ids = getActiveMultiIds(state);
          if (ids.length < 2) return state;

          const section = selectCurrentPageComponents(state).find((s) =>
            (s.children ?? []).some((c) => ids.includes(c.id))
          );
          if (!section) return state;

          const kids = section.children ?? [];

          // anyone already grouped with a selected item joins the new group
          const oldGroups = new Set(
            kids
              .filter((c) => ids.includes(c.id))
              .map((c) => c.settings?.groupId)
              .filter(Boolean)
          );

          const targetIds = kids
            .filter(
              (c) =>
                ids.includes(c.id) ||
                (c.settings?.groupId && oldGroups.has(c.settings.groupId))
            )
            .map((c) => c.id);

          const groupId = uuidv4();

          return {
            ...editBoth(state, (components) =>
              components.map((s) =>
                s.id !== section.id
                  ? s
                  : {
                    ...s,
                    children: (s.children ?? []).map((c) =>
                      targetIds.includes(c.id)
                        ? { ...c, settings: { ...c.settings, groupId } }
                        : c
                    ),
                  }
              )
            ),
            multiSelectIds: [],
            selectedComponentId:
              state.selectedComponentId &&
                targetIds.includes(state.selectedComponentId)
                ? state.selectedComponentId
                : targetIds[0],
          };
        });
      },

      ungroupSelected: () => {
        set((state) => {
          const multi = getActiveMultiIds(state);
          const ids = multi.length
            ? multi
            : state.selectedComponentId
              ? [state.selectedComponentId]
              : [];

          const groupIds = new Set<string>();
          selectCurrentPageComponents(state).forEach((section) =>
            (section.children ?? []).forEach((c) => {
              if (ids.includes(c.id) && c.settings?.groupId) {
                groupIds.add(c.settings.groupId);
              }
            })
          );

          if (groupIds.size === 0) return state;

          return {
            ...editBoth(state, (components) =>
              components.map((s) =>
                s.children
                  ? {
                    ...s,
                    children: s.children.map((c) =>
                      c.settings?.groupId && groupIds.has(c.settings.groupId)
                        ? { ...c, settings: { ...c.settings, groupId: undefined } }
                        : c
                    ),
                  }
                  : s
              )
            ),
            multiSelectIds: [],
          };
        });
      },

      updateComponentContent: (id, content) => {
        set((state) => ({
          ...editBoth(state, (components) =>
            updateRecursive(components, id, (component) => ({
              ...component,
              content: { ...component.content, ...content },
            }))
          ),
        }));
      },

      updateComponentStyle: (id, style) => {
        set((state) => ({
          ...editBoth(state, (components) =>
            updateRecursive(components, id, (component) => ({
              ...component,
              style: { ...component.style, ...style },
            }))
          ),
        }));
      },

      deleteComponent: (id) => {
        set((state) => ({
          ...editBoth(state, (components) =>
            deleteRecursive(components, id)
          ),
          selectedComponentId:
            state.selectedComponentId === id ? null : state.selectedComponentId,
        }));
      },

      duplicateComponent: (id) => {
        set((state) => {
          if (id === FOOTER_SECTION_ID) return state;
          let clonedId: string | null = null;

          const next = editBoth(state, (sections) => {
            const index = sections.findIndex((s) => s.id === id);
            if (index !== -1) {
              const copy = cloneWithNewIds(sections[index]);
              clonedId = copy.id;
              const list = [...sections];
              list.splice(index + 1, 0, copy);
              return list;
            }
            return sections.map((section) => {
              const child = section.children?.find((c) => c.id === id);
              if (!child) return section;
              const copy = cloneWithNewIds(child);
              copy.settings = { ...copy.settings, groupId: undefined };
              clonedId = copy.id;
              return { ...section, children: [...(section.children ?? []), copy] };
            });
          });

          return { ...next, selectedComponentId: clonedId ?? state.selectedComponentId };
        });
      },

      reorderSections: (oldIndex, newIndex) => {
        set((state) => ({
          pages: withCurrentPageComponents(state, (components) =>
            moveItem(components, oldIndex, newIndex)
          ),
        }));
      },

      fitSectionToContent: (sectionId) => {
        set((state) =>
          editBoth(state, (list) =>
            updateRecursive(list, sectionId, (s) =>
              rescaleSectionHeight(s, { onlyGrow: false })
            )
          )
        );
      },

      growSectionToFit: (sectionId) => {
        set((state) =>
          editBoth(state, (list) =>
            updateRecursive(list, sectionId, (s) =>
              rescaleSectionHeight(s, { onlyGrow: true })
            )
          )
        );
      },

      clearAll: () => {
        set({
          footerSection: createFooterSection(),
          pages: [createDefaultPage(1, 'Home')],
          currentPageId: 1,
          selectedComponentId: null,
          multiSelectIds: [],
        });
      },

      loadWebsite: (pages, currentPageId) => {
        set({ pages, currentPageId, selectedComponentId: null });
      },
    }),
    {
      name: 'website-builder-storage',
      partialize: (state) => ({
        pages: state.pages,
        currentPageId: state.currentPageId,
        footerSection: state.footerSection,
      }),
    }
  )
);