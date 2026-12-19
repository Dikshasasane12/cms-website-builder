import type { ComponentType } from '../types/website.types';

export type TemplateChildSpec = {
    type: Exclude<ComponentType, 'Section'>;
    content?: Record<string, any>;
    style: Record<string, any>;
    settings?: Record<string, any>;
};

// One saved/default template: a whole section.
export type TemplateSpec = {
    canvasHeight: number;
    sectionStyle?: Record<string, any>;
    children: TemplateChildSpec[];
};

export type SavedTemplate = {
    id: string | number;
    name: string;
    data: TemplateSpec;
};