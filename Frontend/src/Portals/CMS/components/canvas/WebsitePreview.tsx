import { useMemo } from 'react';
import { useBuilderStore, selectCurrentPageComponents, FOOTER_SECTION_ID } from '../../store/builder.store';
import PageRenderer from './PageRenderer';
import { SiteContext } from './SiteContext';

function WebsitePreview({ websiteId }: { websiteId?: string | null }) {
  const components = useBuilderStore(selectCurrentPageComponents);
  const pages = useBuilderStore((state) => state.pages);
  const currentPageId = useBuilderStore((state) => state.currentPageId);
  const selectPage = useBuilderStore((state) => state.selectPage);
  const currentPage = pages.find((page) => page.id === currentPageId);

  const site = useMemo(() => ({ pages, navigate: selectPage }), [pages, selectPage]);

  return (
    <SiteContext.Provider value={site}>
      <PageRenderer
        components={components.filter((c) => c.id !== FOOTER_SECTION_ID)}
        websiteId={websiteId}
        pageId={currentPageId}
        pageName={currentPage?.name}
      />
    </SiteContext.Provider>
  );
}

export default WebsitePreview;