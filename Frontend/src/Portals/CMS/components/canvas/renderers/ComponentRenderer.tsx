import {
  componentRegistry,
} from './componentRegistry';

import type {
  WebsiteComponent,
} from '../../../types/website.types';

interface Props {
  component: WebsiteComponent;

  isPreview?: boolean;
  websiteId?: string | null;
  pageId?: number;
  pageName?: string;
}

function ComponentRenderer({ component, isPreview, websiteId, pageId, pageName }: Props) {
  if (
    component.type !== 'Text' &&
    component.type !== 'Image' &&
    component.type !== 'Button' &&
    component.type !== 'Container' &&
    component.type !== 'Form' &&
    component.type !== 'Carousel' &&
    component.type !== 'Search' &&
    component.type !== 'LogoTicker' &&
    component.type !== 'TextTicker' &&
    component.type !== 'Icon' &&
    component.type !== 'Card' &&
    component.type !== 'CardGrid' &&
    component.type !== 'Element' &&
    component.type !== 'LocationMap' &&
    component.type !== 'Link' &&
    component.type !== 'Table' &&
    component.type !== 'Video' &&
    component.type !== 'Audio' &&
    component.type !== 'Faq' &&
    component.type !== 'Counter'
  ) {
    return null;
  }

  const Renderer =
    componentRegistry[
    component.type
    ];

  return (
    <Renderer
      component={component}
      isPreview={isPreview}
      websiteId={websiteId}
      pageId={pageId}
      pageName={pageName}
    />
  );
}

export default ComponentRenderer;