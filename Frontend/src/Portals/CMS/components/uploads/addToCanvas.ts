import { FOOTER_SECTION_ID, selectCurrentPageComponents, useBuilderStore } from "../../store/builder.store";
import type { MediaType } from "./mediaStore";
import type { ComponentType } from "../../types/website.types";

export function addComponentToCanvas(type: Exclude<ComponentType, "Section">, elementId?: string): void {
    const store = useBuilderStore.getState();
    const sections = selectCurrentPageComponents(store);
    const selected = store.selectedComponentId;
    const target =
        sections.find((section) => section.id === selected && section.id !== FOOTER_SECTION_ID) ??
        sections.find((section) => section.id !== FOOTER_SECTION_ID && section.children?.some((child) => child.id === selected)) ??
        sections.find((section) => section.id !== FOOTER_SECTION_ID);

    let sectionId = target?.id;
    if (!sectionId) {
        store.addSection();
        sectionId = useBuilderStore.getState().selectedComponentId!;
    }
    store.addComponentToSection(sectionId, type, undefined, undefined, elementId);
    window.dispatchEvent(new CustomEvent("builder-toast", { detail: `Added ${type === "Element" ? "element" : type}` }));
}

// Puts the uploaded file into the component that was just created (it is the selected one).
export function fillMedia(type: MediaType, src: string, name: string) {
    const { selectedComponentId, updateComponentContent } = useBuilderStore.getState();
    if (!selectedComponentId) return;
    const extra = type === "Image" ? { alt: name } : type === "Audio" ? { title: name } : {};
    updateComponentContent(selectedComponentId, { src, ...extra });
}

// Click to add: selects the active section or the first available section.
export function addMediaToCanvas(type: MediaType, src: string, name: string) {
    addComponentToCanvas(type);
    fillMedia(type, src, name);
}