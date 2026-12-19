import type { MenuType } from "../../types/website.types";

export const MENU_TYPES: { id: MenuType; name: string; tag: "Popular" | "Advanced"; hint: string }[] = [
    { id: "dropdown", name: "Horizontal Dropdown", tag: "Popular", hint: "Items open below on hover" },
    { id: "mega", name: "Mega Menu", tag: "Advanced", hint: "Wide panel with columns" },
    { id: "flyout", name: "Flyout Menu", tag: "Advanced", hint: "Sub-menu opens to the side" },
    { id: "hamburger", name: "Hamburger Menu", tag: "Popular", hint: "Only a ☰ button, even on desktop" },
    { id: "tabs", name: "Tabs Menu", tag: "Advanced", hint: "Links look like tabs" },
];