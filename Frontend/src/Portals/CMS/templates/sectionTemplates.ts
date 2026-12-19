// Ready-made section layouts (like PowerPoint slide layouts). Picking one in
// the "Themes" gallery adds a new Section to the current page, already filled
// with placeholder Text / Image / Button items. Every item is a normal
// component afterwards - the user can edit, move, resize or delete it.
//
// Positions are percentages of the section (xPercent, yPercent, widthPercent,
// heightPercent), same as every other component. Anything not listed in
// `style` falls back to that component type's default style.

export type TemplateChildSpec = {
  type: 'Text' | 'Image' | 'Button' | 'Container';
  content?: Record<string, any>;
  style: Record<string, any>;
};

export type SectionTemplate = {
  id: string;
  name: string;
  canvasHeight: number;
  children: TemplateChildSpec[];
};

function heading(
  text: string,
  x: number,
  y: number,
  w: number,
  h: number,
  fontSize = 36,
  extra: Record<string, any> = {}
): TemplateChildSpec {
  return {
    type: 'Text',
    content: { text },
    style: {
      xPercent: x,
      yPercent: y,
      widthPercent: w,
      heightPercent: h,
      fontSize,
      fontWeight: '700',
      ...extra,
    },
  };
}

function paragraph(
  text: string,
  x: number,
  y: number,
  w: number,
  h: number,
  fontSize = 16,
  extra: Record<string, any> = {}
): TemplateChildSpec {
  return {
    type: 'Text',
    content: { text },
    style: {
      xPercent: x,
      yPercent: y,
      widthPercent: w,
      heightPercent: h,
      fontSize,
      color: '#374151',
      lineHeight: 1.6,
      ...extra,
    },
  };
}

function image(x: number, y: number, w: number, h: number): TemplateChildSpec {
  return {
    type: 'Image',
    content: { src: '', alt: 'Website image' },
    style: { xPercent: x, yPercent: y, widthPercent: w, heightPercent: h },
  };
}

function button(label: string, x: number, y: number, w: number, h: number): TemplateChildSpec {
  return {
    type: 'Button',
    content: { label },
    style: { xPercent: x, yPercent: y, widthPercent: w, heightPercent: h },
  };
}

function card(x: number, y: number, w: number, h: number): TemplateChildSpec {
  return {
    type: 'Container',
    content: {},
    style: { xPercent: x, yPercent: y, widthPercent: w, heightPercent: h },
  };
}

const SAMPLE =
  'Add your content here. Click this text to edit it and describe your products, services or story.';

export const SECTION_TEMPLATES: SectionTemplate[] = [
  {
    id: 'hero',
    name: 'Title Slide',
    canvasHeight: 420,
    children: [
      heading('Your Headline Here', 10, 26, 80, 22, 44, { textAlign: 'center' }),
      paragraph('A short line that explains what you do.', 20, 52, 60, 14, 20, {
        textAlign: 'center',
        color: '#6b7280',
      }),
      button('Get Started', 40, 72, 20, 12),
    ],
  },
  {
    id: 'title-content',
    name: 'Title and Content',
    canvasHeight: 420,
    children: [
      heading('Section Title', 5, 6, 90, 16, 36),
      paragraph(SAMPLE, 5, 26, 90, 60, 18),
    ],
  },
  {
    id: 'section-header',
    name: 'Section Header',
    canvasHeight: 300,
    children: [
      heading('Section Header', 5, 30, 65, 25, 44),
      paragraph('A short description of this section.', 5, 58, 65, 15, 18, {
        color: '#6b7280',
      }),
    ],
  },
  {
    id: 'two-content',
    name: 'Two Content',
    canvasHeight: 420,
    children: [
      heading('Section Title', 5, 6, 90, 16, 32),
      paragraph(SAMPLE, 5, 26, 43, 60),
      paragraph(SAMPLE, 52, 26, 43, 60),
    ],
  },
  {
    id: 'comparison',
    name: 'Comparison',
    canvasHeight: 460,
    children: [
      heading('Comparison', 5, 4, 90, 14, 32),
      card(4, 21, 45, 72),
      card(51, 21, 45, 72),
      heading('Option One', 6, 24, 41, 12, 22),
      paragraph(SAMPLE, 6, 38, 41, 50),
      heading('Option Two', 53, 24, 41, 12, 22),
      paragraph(SAMPLE, 53, 38, 41, 50),
    ],
  },
  {
    id: 'title-only',
    name: 'Title Only',
    canvasHeight: 200,
    children: [heading('Section Title', 5, 28, 90, 32, 40)],
  },
  {
    id: 'blank',
    name: 'Blank',
    canvasHeight: 300,
    children: [],
  },
  {
    id: 'content-image',
    name: 'Content with Image',
    canvasHeight: 420,
    children: [
      image(5, 10, 42, 80),
      heading('Your Title', 53, 12, 42, 16, 30),
      paragraph(SAMPLE, 53, 32, 42, 42),
      button('Learn More', 53, 80, 22, 10),
    ],
  },
  {
    id: 'picture-caption',
    name: 'Picture with Caption',
    canvasHeight: 460,
    children: [
      image(20, 6, 60, 68),
      paragraph('Write a caption for the picture here.', 20, 78, 60, 14, 16, {
        textAlign: 'center',
        color: '#6b7280',
      }),
    ],
  },
];