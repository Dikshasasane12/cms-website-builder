import { FOOTER_SECTION_ID, selectCurrentPageComponents, useBuilderStore } from "../../store/builder.store";
import type { MediaType } from "./mediaStore";

// Puts the uploaded file into the component that was just created (it is the selected one).
export function fillMedia(type: MediaType, src: string, name: string) {
    const { selectedComponentId, updateComponentContent } = useBuilderStore.getState();
    if (!selectedComponentId) return;
    const extra = type === "Image" ? { alt: name } : type === "Audio" ? { title: name } : {};
    updateComponentContent(selectedComponentId, { src, ...extra });
}

// Click to add: uses the selected section, else the last one, else creates a new section.
export function addMediaToCanvas(type: MediaType, src: string, name: string) {
    const store = useBuilderStore.getState();
    const sections = selectCurrentPageComponents(store);
    const selected = store.selectedComponentId;
    const target =
        sections.find((s) => s.id === selected || s.children?.some((c) => c.id === selected)) ??
        sections.filter((s) => s.id !== FOOTER_SECTION_ID).pop();

    let sectionId = target?.id;
    if (!sectionId) {
        store.addSection();
        sectionId = useBuilderStore.getState().selectedComponentId!;
    }
    store.addComponentToSection(sectionId, type);
    fillMedia(type, src, name);
}