import { createContext } from 'react';
import type { Page } from '../../types/website.types';

export type SiteContextValue = {
  pages: Page[];
  navigate: (pageId: number) => void;
} | null;

export const SiteContext = createContext<SiteContextValue>(null);