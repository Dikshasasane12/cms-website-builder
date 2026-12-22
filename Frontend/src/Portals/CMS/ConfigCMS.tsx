import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import type { DragEvent } from "react";
import "./ConfigCMS.css";
import { Link, useSearchParams } from "react-router-dom";
import Palette from "./components/canvas/Palette";
import Editor from "./components/canvas/Editor";
import WebsitePreview from "./components/canvas/WebsitePreview";
import DevicePreviewModal from "./components/canvas/DevicePreviewModal";
import type { PreviewDevice } from "./components/canvas/DevicePreviewModal";
import Navbar from "./components/navbar/Navbar";
import Footer from "./components/footer/Footer";
import PropertiesPanel from "./components/properties-panel/PropertiesPanel";
import PagesPanel from "./components/pages/PagesPanel";
import { useBuilderStore } from "./store/builder.store";
import type { NavbarData, FooterData, Page, NavbarItemKey, FooterItemKey } from "./types/website.types";
import { createWebsite, updateWebsite, getWebsite, NotFoundError, DomainTakenError } from "./api/websiteApi";
import { isValidAddress, slugifyWebsiteName } from "./utils/domain";
import type { WebsiteContent } from "./types/website.types";
import { useUndoRedo } from "./hooks/useUndoRedo";
import { startEditorSessionFor, clearEditorSession } from "./utils/editorSession";
import CmsAuthBar from "./auth/CmsAuthBar";
import { useCmsUser } from "./auth/useCmsUser";
import Section from "./components/canvas/Section";
import { FOOTER_SECTION_ID } from "./store/builder.store";
import { DndContext, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext } from "@dnd-kit/sortable";
import { persistEmbeddedMedia } from "./components/uploads/persistMedia";

const defaultNavbar: NavbarData = {
    logoText: "Logo/Website Name",
    logoUrl: "",
    logoPosition: "left",
    logoHeight: 28,
    links: [
        { id: 1, label: "Home", linkedPageId: null },
        { id: 2, label: "About", linkedPageId: null },
        { id: 3, label: "Services", linkedPageId: null },
        { id: 4, label: "Contact", linkedPageId: null },
    ],
    activeLinkStyle: "underline",
    buttonText: "Get Started",
    buttonUrl: "#",
    buttonPadding: 10,
    backgroundColor: "#ffffff",
    textColor: "#1a1a1a",
    fontSize: 16,
    fontWeight: 500,
    height: 64,
    linkSpacing: 24,
    padding: 20,
    order: ["logo", "links", "button"],
};

const defaultFooter: FooterData = {
    description: "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium.",
    address: "21 Revolution Street, Paris, France",
    phone: "+1 555 123456",
    email: "support@company.com",
    copyrightText: "© 2026 Copyright: Website Name",
    socialLinks: [
        { id: 1, name: "Facebook", url: "", icon: "" },
        { id: 2, name: "Twitter", url: "", icon: "" },
    ],
    backgroundColor: "#1f2937",
    textColor: "#ffffff",
    fontSize: 14,
    padding: 32,
    order: ["contact", "about", "socials"],

    logoText: "Company Name",
    tagline: "Accelerate • Transform • Succeed",
    socialsHeading: "Connect With Us",
    columns: [
        {
            id: 1,
            title: "Products & Services",
            links: [
                { id: 11, label: "Product One", linkedPageId: null, url: "" },
                { id: 12, label: "Product Two", linkedPageId: null, url: "" },
            ],
        },
        {
            id: 2,
            title: "Company",
            links: [
                { id: 21, label: "About Us", linkedPageId: null, url: "" },
                { id: 22, label: "Careers", linkedPageId: null, url: "" },
            ],
        },
    ],
    legalLinks: [
        { id: 31, label: "Privacy Policy", linkedPageId: null, url: "" },
        { id: 32, label: "Terms of Use", linkedPageId: null, url: "" },
    ],
    showBackToTop: true,
};

// Everything Undo/Redo covers: pages + navbar + footer
type Snapshot = {
    pages: Page[];
    navbar: NavbarData;
    footer: FooterData;
    isNavbarAdded: boolean;
    isFooterAdded: boolean;
};

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2;
const clampZoom = (z: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(z * 100) / 100));
const initialDevice = (): PreviewDevice =>
    window.matchMedia("(max-width: 768px) and (pointer: coarse)").matches ? "mobile" : "desktop";

// Ctrl+Z inside a text box should undo the typing, not the whole website.
function isTextEditingTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    if (target.isContentEditable || target.tagName === "TEXTAREA" || target.tagName === "SELECT") return true;
    if (target.tagName !== "INPUT") return false;
    const type = (target as HTMLInputElement).type;
    return !["checkbox", "radio", "range", "color", "button", "file", "submit"].includes(type);
}

function ConfigCMSInner() {
    const { loggedIn } = useCmsUser();
    const dndSensors = useSensors(
        useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
        useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
        useSensor(KeyboardSensor)
    );

    const [navbar, setNavbar] = useState<NavbarData>(() => {
        const saved = localStorage.getItem("navbarData");
        return saved ? JSON.parse(saved) : defaultNavbar;
    });

    const [footer, setFooter] = useState<FooterData>(() => {
        const saved = localStorage.getItem("footerData");
        return saved ? JSON.parse(saved) : defaultFooter;
    });

    const [isNavbarAdded, setIsNavbarAdded] = useState(() => {
        const saved = localStorage.getItem("isNavbarAdded");
        return saved ? JSON.parse(saved) : false;
    });

    const [isFooterAdded, setIsFooterAdded] = useState(() => {
        const saved = localStorage.getItem("isFooterAdded");
        return saved ? JSON.parse(saved) : false;
    });

    const [device, setDevice] = useState<PreviewDevice>(initialDevice);
    const [savedPreview, setSavedPreview] = useState<{ siteUrl: string | null; name: string; savedAt: number } | null>(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [siteSettingsOpen, setSiteSettingsOpen] = useState(false);
    const [toast, setToast] = useState("");

    const [selectedElement, setSelectedElement] = useState<"navbar" | "footer" | null>(null);
    const [isPreview, setIsPreview] = useState(false);

    const [websiteId, setWebsiteId] = useState<string | null>(() =>
        new URLSearchParams(window.location.search).get("id") ??
        localStorage.getItem("websiteId")
    );

    const [isNavbarDragOver, setIsNavbarDragOver] = useState(false);
    const [websiteDomain, setWebsiteDomain] = useState<string>(
        () => localStorage.getItem("websiteDomain") ?? ""
    );
    const [savedWebsiteDomain, setSavedWebsiteDomain] = useState<string | null>(null);
    const [addressEdited, setAddressEdited] = useState(false);

    const [websiteName, setWebsiteName] = useState<string>(
        () => localStorage.getItem("websiteName") ?? ""
    );
    const [isFooterDragOver, setIsFooterDragOver] = useState(false);

    // Side panels and canvas zoom
    const [leftPanelOpen, setLeftPanelOpen] = useState(true);
    const [rightPanelOpen, setRightPanelOpen] = useState(true);
    const [zoom, setZoom] = useState(() => initialDevice() === "mobile" ? 0.45 : 1);
    const editorWrapperRef = useRef<HTMLDivElement>(null);
    const builderRef = useRef<HTMLDivElement>(null);
    const mobileMenuRef = useRef<HTMLDivElement>(null);
    const siteSettingsRef = useRef<HTMLDivElement>(null);
    const pinchRef = useRef<{ distance: number; zoom: number } | null>(null);
    const zoomRef = useRef(zoom);
    zoomRef.current = zoom;

    const zoomBy = (delta: number) => setZoom((z) => clampZoom(z + delta));

    // Fit the 1200px-wide page into the space the canvas has right now.
    const fitZoom = () => {
        const width = editorWrapperRef.current?.clientWidth;
        if (!width) return;
        setZoom(clampZoom((width - 48) / 1200));
    };

    // His Zustand store — used to keep the two selection systems from overlapping
    const clearAll = useBuilderStore((state) => state.clearAll);
    const selectComponent = useBuilderStore((state) => state.selectComponent);
    const selectedComponentId = useBuilderStore((state) => state.selectedComponentId);
    const pages = useBuilderStore((state) => state.pages);
    const currentPageId = useBuilderStore((state) => state.currentPageId);
    const addPage = useBuilderStore((state) => state.addPage);
    const selectPage = useBuilderStore((state) => state.selectPage);
    const loadWebsite = useBuilderStore((state) => state.loadWebsite);
    const deleteComponent = useBuilderStore((state) => state.deleteComponent);
    const reorderSections = useBuilderStore((state) => state.reorderSections);
    const updateComponentStyle = useBuilderStore((state) => state.updateComponentStyle);

    const renamePage = useBuilderStore((state) => state.renamePage);
    const deletePage = useBuilderStore((state) => state.deletePage);
    const reorderPages = useBuilderStore((state) => state.reorderPages);

    const footerSection = useBuilderStore((state) => state.footerSection);
    const setFooterSection = useBuilderStore((state) => state.setFooterSection);

    // ---------- Undo / Redo ----------
    const snapshot = useMemo<Snapshot>(
        () => ({ pages, navbar, footer, isNavbarAdded, isFooterAdded }),
        [pages, navbar, footer, isNavbarAdded, isFooterAdded]
    );

    const restoreSnapshot = useCallback(
        (snap: Snapshot) => {
            const current = useBuilderStore.getState();

            // Stay on the current page, unless it no longer exists, or the change being
            // undone was on a different page (then jump there so the undo is visible).
            let nextPageId = snap.pages.some((p) => p.id === current.currentPageId)
                ? current.currentPageId
                : snap.pages[0].id;

            const openPageUntouched =
                snap.pages.find((p) => p.id === nextPageId) ===
                current.pages.find((p) => p.id === nextPageId);

            if (openPageUntouched) {
                const changedPage = snap.pages.find(
                    (p) => current.pages.find((old) => old.id === p.id) !== p
                );
                if (changedPage) nextPageId = changedPage.id;
            }

            loadWebsite(snap.pages, nextPageId);
            setNavbar(snap.navbar);
            setFooter(snap.footer);
            setIsNavbarAdded(snap.isNavbarAdded);
            setIsFooterAdded(snap.isFooterAdded);
            setSelectedElement(null);
        },
        [loadWebsite]
    );

    const history = useUndoRedo(snapshot, restoreSnapshot);
    const { undo, redo, canUndo, canRedo } = history;
    const resetHistory = history.reset;

    // Keyboard shortcuts
    useEffect(() => {
        if (isPreview) return;

        function handleKeyDown(event: KeyboardEvent) {
            if (!(event.ctrlKey || event.metaKey) || isTextEditingTarget(event.target)) return;
            const key = event.key.toLowerCase();

            if (key === "z" && !event.shiftKey) {
                event.preventDefault(); undo();
            } else if ((key === "z" && event.shiftKey) || key === "y") {
                event.preventDefault(); redo();
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isPreview, undo, redo]);

    // Ctrl + mouse wheel (or a trackpad pinch) zooms the canvas instead of the whole browser page.
    useEffect(() => {
        const el = editorWrapperRef.current;
        if (!el) return;

        const onWheel = (event: WheelEvent) => {
            if (!event.ctrlKey && !event.metaKey) return;
            event.preventDefault();
            setZoom((z) => clampZoom(z + (event.deltaY < 0 ? 0.1 : -0.1)));
        };

        el.addEventListener("wheel", onWheel, { passive: false });
        return () => el.removeEventListener("wheel", onWheel);
    }, [isPreview]);

    // Whenever a body component gets selected (his store), deselect Navbar/Footer.
    useEffect(() => {
        if (selectedComponentId) {
            setSelectedElement(null);
        }
    }, [selectedComponentId]);

    useEffect(() => {
        const isTouch = window.matchMedia("(max-width: 768px) and (pointer: coarse)").matches;
        if (!isTouch) return;
        setRightPanelOpen(!leftPanelOpen && Boolean(selectedComponentId || selectedElement));
    }, [leftPanelOpen, selectedComponentId, selectedElement]);

    useEffect(() => {
        const wrapper = editorWrapperRef.current;
        if (!wrapper || !window.matchMedia("(max-width: 768px) and (pointer: coarse)").matches) return;

        const distance = (touches: TouchList) =>
            Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);

        const onTouchStart = (event: TouchEvent) => {
            if (event.touches.length === 2) {
                pinchRef.current = { distance: distance(event.touches), zoom: zoomRef.current };
            }
        };
        const onTouchMove = (event: TouchEvent) => {
            if (event.touches.length !== 2) return;
            if (!pinchRef.current) {
                pinchRef.current = { distance: distance(event.touches), zoom: zoomRef.current };
                return;
            }
            event.preventDefault();
            const nextZoom = pinchRef.current.zoom * distance(event.touches) / pinchRef.current.distance;
            setZoom(clampZoom(Math.min(1.5, nextZoom)));
        };
        const onTouchEnd = (event: TouchEvent) => {
            if (event.touches.length < 2) pinchRef.current = null;
        };

        wrapper.addEventListener("touchstart", onTouchStart, { passive: true });
        wrapper.addEventListener("touchmove", onTouchMove, { passive: false });
        wrapper.addEventListener("touchend", onTouchEnd);
        wrapper.addEventListener("touchcancel", onTouchEnd);
        return () => {
            wrapper.removeEventListener("touchstart", onTouchStart);
            wrapper.removeEventListener("touchmove", onTouchMove);
            wrapper.removeEventListener("touchend", onTouchEnd);
            wrapper.removeEventListener("touchcancel", onTouchEnd);
        };
    }, []);

    useEffect(() => {
        const builder = builderRef.current;
        if (!builder || !window.matchMedia("(max-width: 768px) and (pointer: coarse)").matches) return;

        const viewport = window.visualViewport;
        const updateViewport = () => {
            const height = viewport?.height ?? window.innerHeight;
            const offsetTop = viewport?.offsetTop ?? 0;
            const bottomInset = Math.max(0, window.innerHeight - offsetTop - height);
            builder.style.setProperty("--mobile-viewport-height", `${height}px`);
            builder.style.setProperty("--mobile-vv-bottom-inset", `${bottomInset}px`);
            builder.style.setProperty("--mobile-properties-max-height", `${Math.round(height * 0.45)}px`);
            builder.style.setProperty("--mobile-palette-max-height", `${Math.round(height * 0.55)}px`);

            const canvas = editorWrapperRef.current;
            if (!canvas) return;
            const visibleBottom = offsetTop + height;
            const blockers = [
                builder.querySelector<HTMLElement>(".palette-rail"),
                builder.querySelector<HTMLElement>(".palette-flyout"),
                builder.querySelector<HTMLElement>(".right-panel:not(.is-collapsed)"),
                builder.querySelector<HTMLElement>(".touch-selection-actions"),
            ].filter((element): element is HTMLElement =>
                Boolean(element && getComputedStyle(element).display !== "none")
            );
            const canvasBottom = blockers.reduce(
                (bottom, element) => Math.min(bottom, element.getBoundingClientRect().top),
                visibleBottom
            );
            const canvasTop = canvas.getBoundingClientRect().top;
            canvas.style.height = `${Math.max(100, canvasBottom - canvasTop - 8)}px`;
            canvas.style.flex = "0 0 auto";
        };

        const observer = new ResizeObserver(updateViewport);
        observer.observe(builder);
        if (editorWrapperRef.current) observer.observe(editorWrapperRef.current);
        builder.querySelectorAll(".palette-rail, .palette-flyout, .right-panel, .touch-selection-actions").forEach((element) => {
            observer.observe(element);
        });
        const onFocusIn = (event: FocusEvent) => {
            const target = event.target;
            if (target instanceof HTMLElement && target.closest(".right-panel")) {
                window.requestAnimationFrame(() => target.scrollIntoView({ block: "nearest" }));
            }
        };

        updateViewport();
        window.addEventListener("resize", updateViewport);
        window.addEventListener("focusin", onFocusIn);
        viewport?.addEventListener("resize", updateViewport);
        viewport?.addEventListener("scroll", updateViewport);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", updateViewport);
            window.removeEventListener("focusin", onFocusIn);
            viewport?.removeEventListener("resize", updateViewport);
            viewport?.removeEventListener("scroll", updateViewport);
        };
    }, [leftPanelOpen, rightPanelOpen, selectedComponentId, selectedElement, isPreview]);

    useEffect(() => {
        if (!selectedComponentId) return;
        const wrapper = editorWrapperRef.current;
        if (!wrapper) return;
        const frame = window.requestAnimationFrame(() => {
            const target = Array.from(wrapper.querySelectorAll<HTMLElement>("[data-component-id]"))
                .find((element) => element.dataset.componentId === selectedComponentId);
            if (target) target.scrollIntoView({ block: "nearest", inline: "nearest" });
        });
        return () => window.cancelAnimationFrame(frame);
    }, [selectedComponentId, leftPanelOpen]);

    useEffect(() => {
        if (!mobileMenuOpen && !siteSettingsOpen) return;
        const handlePointerDown = (event: PointerEvent) => {
            const target = event.target;
            if (target instanceof Node && mobileMenuRef.current && !mobileMenuRef.current.contains(target)) {
                setMobileMenuOpen(false);
            }
            if (target instanceof Node && siteSettingsRef.current && !siteSettingsRef.current.contains(target)) {
                setSiteSettingsOpen(false);
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setMobileMenuOpen(false);
                setSiteSettingsOpen(false);
            }
        };
        document.addEventListener("pointerdown", handlePointerDown);
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [mobileMenuOpen, siteSettingsOpen]);

    useEffect(() => {
        const handleToast = (event: Event) => {
            const message = (event as CustomEvent<string>).detail;
            if (!message) return;
            setToast(message);
            window.setTimeout(() => setToast(""), 1800);
        };
        window.addEventListener("builder-toast", handleToast);
        return () => window.removeEventListener("builder-toast", handleToast);
    }, []);

    // `components` (Zustand) autosaves on every change via its `persist`
    // middleware. Navbar/footer previously only saved when the user clicked
    // "Save" — meaning a refresh or closed tab silently dropped any edits
    // made after the last click. Mirror the same autosave behavior here so
    // the two halves of the app behave consistently.
    useEffect(() => {
        localStorage.setItem("navbarData", JSON.stringify(navbar));
    }, [navbar]);

    useEffect(() => {
        localStorage.setItem("footerData", JSON.stringify(footer));
    }, [footer]);

    useEffect(() => {
        localStorage.setItem("isNavbarAdded", JSON.stringify(isNavbarAdded));
    }, [isNavbarAdded]);

    useEffect(() => {
        localStorage.setItem("isFooterAdded", JSON.stringify(isFooterAdded));
    }, [isFooterAdded]);

    useEffect(() => {
        localStorage.setItem("websiteName", websiteName);
    }, [websiteName]);

    useEffect(() => {
        localStorage.setItem("websiteDomain", websiteDomain);
    }, [websiteDomain]);

    useEffect(() => {
        if (!addressEdited) setWebsiteDomain(slugifyWebsiteName(websiteName));
    }, [websiteName, addressEdited]);

    useEffect(() => {
        if (!websiteId) return;

        getWebsite(websiteId)
            .then((res) => {
                const content: WebsiteContent = JSON.parse(res.contentJson);
                setWebsiteName(res.name);
                setSavedWebsiteDomain(res.domain ?? null);
                setWebsiteDomain(res.domain ?? slugifyWebsiteName(res.name));
                setAddressEdited(Boolean(res.domain));
                setNavbar(content.navbar);
                setFooter(content.footer);
                if (content.footer.section) setFooterSection(content.footer.section);
                setIsNavbarAdded(content.isNavbarAdded);
                setIsFooterAdded(content.isFooterAdded);
                loadWebsite(content.pages, content.currentPageId);
                resetHistory({
                    pages: content.pages,
                    navbar: content.navbar,
                    footer: content.footer,
                    isNavbarAdded: content.isNavbarAdded,
                    isFooterAdded: content.isFooterAdded,
                });
            })

            .catch((err) => {
                console.error("Could not load saved website from server:", err);
            });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // only on mount

    function updateNavbar<K extends keyof NavbarData>(field: K, value: NavbarData[K]) {
        setNavbar((prev) => ({ ...prev, [field]: value }));
    }

    function updateFooter<K extends keyof FooterData>(field: K, value: FooterData[K]) {
        setFooter((prev) => ({ ...prev, [field]: value }));
    }

    function addNavLink() {
        setNavbar((prev) => ({
            ...prev,
            links: [...prev.links, { id: Date.now(), label: "New Link", linkedPageId: null }],
        }));
    }

    function updateNavLink(id: number, field: "label" | "linkedPageId", value: string | number | null) {
        setNavbar((prev) => ({
            ...prev,
            links: prev.links.map((link) => (link.id === id ? { ...link, [field]: value } : link)),
        }));
    }

    function removeNavLink(id: number) {
        setNavbar((prev) => ({ ...prev, links: prev.links.filter((link) => link.id !== id) }));
    }

    function reorderNavLinks(fromIndex: number, toIndex: number) {
        setNavbar((prev) => {
            const newLinks = [...prev.links];
            const [movedLink] = newLinks.splice(fromIndex, 1);
            newLinks.splice(toIndex, 0, movedLink);
            return { ...prev, links: newLinks };
        });
    }

    // ---- Dropdown / nested sub-links (one level under a top-level link) ----

    function addSubLink(parentId: number) {
        setNavbar((prev) => ({
            ...prev,
            links: prev.links.map((link) =>
                link.id === parentId
                    ? {
                        ...link,
                        children: [
                            ...(link.children ?? []),
                            { id: Date.now(), label: "New Item", linkedPageId: null },
                        ],
                    }
                    : link
            ),
        }));
    }

    function updateSubLink(
        parentId: number,
        subId: number,
        field: "label" | "linkedPageId",
        value: string | number | null
    ) {
        setNavbar((prev) => ({
            ...prev,
            links: prev.links.map((link) =>
                link.id === parentId
                    ? {
                        ...link,
                        children: (link.children ?? []).map((child) =>
                            child.id === subId ? { ...child, [field]: value } : child
                        ),
                    }
                    : link
            ),
        }));
    }

    function removeSubLink(parentId: number, subId: number) {
        setNavbar((prev) => ({
            ...prev,
            links: prev.links.map((link) =>
                link.id === parentId
                    ? { ...link, children: (link.children ?? []).filter((child) => child.id !== subId) }
                    : link
            ),
        }));
    }

    // ---- Free-drag positions for navbar/footer pieces ----

    function updateNavbarItemPosition(key: NavbarItemKey, xPercent: number, yPercent: number) {
        setNavbar((prev) => ({
            ...prev,
            positions: { ...prev.positions, [key]: { xPercent, yPercent } },
        }));
    }

    function updateFooterItemPosition(key: FooterItemKey, xPercent: number, yPercent: number) {
        setFooter((prev) => ({
            ...prev,
            positions: { ...prev.positions, [key]: { xPercent, yPercent } },
        }));
    }

    function addSocialLink() {
        setFooter((prev) => ({
            ...prev,
            socialLinks: [...prev.socialLinks, { id: Date.now(), name: "New Platform", url: "", icon: "" }],
        }));
    }

    function updateSocialLink(id: number, field: "name" | "url" | "icon", value: string) {
        setFooter((prev) => ({
            ...prev,
            socialLinks: prev.socialLinks.map((link) =>
                link.id === id ? { ...link, [field]: value } : link
            ),
        }));
    }

    function removeSocialLink(id: number) {
        setFooter((prev) => ({
            ...prev,
            socialLinks: prev.socialLinks.filter((link) => link.id !== id),
        }));
    }

    function handleAddNavbar() {
        setIsNavbarAdded(true);
        setSelectedElement("navbar");
        selectComponent(null);
    }

    function handleAddFooter() {
        setIsFooterAdded(true);
        setSelectedElement("footer");
        selectComponent(null);
    }

    function handleOuterDragOver(event: DragEvent<HTMLDivElement>) {
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
    }

    function handleNavbarDrop(event: DragEvent<HTMLDivElement>) {
        event.preventDefault();
        setIsNavbarDragOver(false);
        const type = event.dataTransfer.getData("website-outer-type");
        if (type === "Navbar") handleAddNavbar();
    }

    function handleFooterDrop(event: DragEvent<HTMLDivElement>) {
        event.preventDefault();
        setIsFooterDragOver(false);
        const type = event.dataTransfer.getData("website-outer-type");
        if (type === "Footer") handleAddFooter();
    }

    function handleSelectNavbar() {
        setSelectedElement("navbar");
        selectComponent(null);
    }

    function handleSelectFooter() {
        setSelectedElement("footer");
        selectComponent(null);
    }

    // Navbar/footer/pages now autosave on every change (see the useEffects
    // above), same as the canvas components already did — this button is
    // just an explicit confirmation for the user, not the only save path.
    function handleSave() {
        if (!loggedIn) {
            alert("Please log in to save your website. Without login the website cannot be saved.");
            return;
        }
        const name = websiteName.trim();

        if (!name) {
            alert("Please enter a website name before saving.");
            return;
        }

        const domain = websiteDomain.trim().toLowerCase();
        const unchangedLegacyAddress = Boolean(
            websiteId &&
            savedWebsiteDomain &&
            domain === savedWebsiteDomain.toLowerCase() &&
            !isValidAddress(domain)
        );
        if (!isValidAddress(domain) && !unchangedLegacyAddress) {
            return;
        }

        const content: WebsiteContent = {
            navbar,
            footer: { ...footer, section: footerSection },
            isNavbarAdded,
            isFooterAdded,
            pages,
            currentPageId,
        };
        const contentJson = JSON.stringify(content);

        function onSaved(res: { id: string; name: string; domain?: string | null }) {
            setWebsiteId(res.id);
            setWebsiteName(res.name);
            setWebsiteDomain(res.domain ?? slugifyWebsiteName(res.name));
            setSavedWebsiteDomain(res.domain ?? null);
            setAddressEdited(true);
            localStorage.setItem("websiteId", res.id);
            setSavedPreview({
                siteUrl: res.domain
                    ? `${window.location.origin}/s/${encodeURIComponent(res.domain)}`
                    : null,
                name: res.name,
                savedAt: Date.now(),
            });
        }

        function onFailed(err: unknown) {
            if (err instanceof DomainTakenError) {
                alert(err.message || "That address is already taken. Please choose another.");
                return;
            }
            console.error("Save failed:", err);
            alert(err instanceof Error && err.message && !err.message.startsWith("Failed")
                ? err.message
                : "Save failed — check that the backend is running.");
        }

        const save = websiteId
            ? updateWebsite(websiteId, name, contentJson, domain)
            : createWebsite(name, contentJson, domain);

        save.then(onSaved).catch((err) => {
            if (err instanceof NotFoundError) {
                // Stale id from before auth/ownership existed, or from another
                // account — this id isn't ours. Drop it and save as a new website.
                localStorage.removeItem("websiteId");
                setWebsiteId(null);
                createWebsite(name, contentJson, domain).then(onSaved).catch(onFailed);
                return;
            }
            onFailed(err);
        });
    }

    const handleClearAll = () => {
        const confirmed = window.confirm("This will permanently delete your entire layout. Continue?");
        if (confirmed) {
            clearAll();
            resetHistory({
                pages: useBuilderStore.getState().pages,
                navbar: defaultNavbar,
                footer: defaultFooter,
                isNavbarAdded: false,
                isFooterAdded: false,
            });
            setIsNavbarAdded(false);
            setIsFooterAdded(false);
            setNavbar(defaultNavbar);
            setFooter(defaultFooter);
            setSelectedElement(null);
            localStorage.removeItem("navbarData");
            localStorage.removeItem("isNavbarAdded");
            localStorage.removeItem("footerData");
            localStorage.removeItem("isFooterAdded");
        }
    };

    function handleDeletePage(pageId: number) {
        if (pages.length <= 1) return;
        deletePage(pageId);

        // Navbar links to the deleted page would go nowhere: unlink them (link itself stays)
        setNavbar((prev) => ({
            ...prev,
            links: prev.links.map((link) =>
                link.linkedPageId === pageId ? { ...link, linkedPageId: null } : link
            ),
        }));
    }

    function handleNavigate(pageId: number | null) {
        if (pageId !== null) {
            selectPage(pageId);
        }
    }

    const activePage = pages.find((page) => page.id === currentPageId);
    const selectedSection = activePage?.components.find(
        (component) => component.id === selectedComponentId && component.id !== FOOTER_SECTION_ID
    );
    const selectedChild = activePage?.components
        .flatMap((section) => section.children ?? [])
        .find((component) => component.id === selectedComponentId);
    const selectedCanvasItem = selectedSection ?? selectedChild;

    function moveSelected(direction: -1 | 1) {
        if (selectedSection) {
            const index = activePage?.components.filter((component) => component.id !== FOOTER_SECTION_ID)
                .findIndex((component) => component.id === selectedSection.id) ?? -1;
            if (index >= 0) reorderSections(index, index + direction);
        } else if (selectedChild) {
            const y = Number(selectedChild.style.yPercent ?? 0);
            updateComponentStyle(selectedChild.id, { yPercent: Math.max(0, y + direction * 5) });
        }
    }

    const addressIsUnchangedLegacy = Boolean(
        websiteId &&
        savedWebsiteDomain &&
        websiteDomain.toLowerCase() === savedWebsiteDomain.toLowerCase() &&
        !isValidAddress(websiteDomain)
    );
    const showAddressError = addressEdited && Boolean(websiteDomain) &&
        !isValidAddress(websiteDomain) && !addressIsUnchangedLegacy;
    const showAddressHint = showAddressError || !websiteDomain || !addressEdited;

    function renderSiteFields(suffix: string) {
        return (
            <>
                <input
                    type="text"
                    className="website-name-input"
                    placeholder="Website name"
                    aria-label="Website name"
                    maxLength={60}
                    value={websiteName}
                    onChange={(event) => setWebsiteName(event.target.value)}
                />
                <div className="website-address-field">
                    <label htmlFor={`website-address-${suffix}`}>Address</label>
                    <div className="website-address-input">
                        <span>{window.location.origin}/s/</span>
                        <input
                            id={`website-address-${suffix}`}
                            type="text"
                            autoCapitalize="none"
                            autoCorrect="off"
                            maxLength={40}
                            value={websiteDomain}
                            aria-invalid={showAddressError}
                            aria-describedby={showAddressHint ? `website-address-error-${suffix}` : undefined}
                            onChange={(event) => {
                                setAddressEdited(true);
                                setWebsiteDomain(event.target.value.toLowerCase());
                            }}
                        />
                    </div>
                    {showAddressHint && (
                        <span
                            id={`website-address-error-${suffix}`}
                            className={`website-address-error${showAddressError ? " is-invalid" : ""}`}
                            role="status"
                        >
                            Use 3–40 lowercase letters, numbers, or single hyphens; start and end with a letter or number. Reserved addresses are unavailable.
                        </span>
                    )}
                    {suffix === "mobile" && websiteId && savedWebsiteDomain && (
                        <a
                            className="site-settings-live-link"
                            href={`${window.location.origin}/s/${encodeURIComponent(savedWebsiteDomain)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            View live site
                        </a>
                    )}
                </div>
            </>
        );
    }

    const closeSavedPreview = useCallback(() => setSavedPreview(null), []);
    const showPropertiesPanel = rightPanelOpen && (
        !window.matchMedia("(max-width: 768px) and (pointer: coarse)").matches ||
        Boolean(selectedCanvasItem || selectedElement)
    );

    return (
        <div className="builder" ref={builderRef}>
            {!isPreview ? (
                <div className="builder-mobile-toolbar">
                    <strong>WEBSITE BUILDER</strong>
                    <button className="btn btn-primary" type="button" onClick={handleSave}>Save</button>
                    <div className="mobile-more-wrap" ref={mobileMenuRef}>
                        <button
                            type="button"
                            className="mobile-more-button"
                            aria-label="More builder options"
                            aria-expanded={mobileMenuOpen}
                            onClick={() => setMobileMenuOpen((open) => !open)}
                        >
                            ⋮
                        </button>
                        {mobileMenuOpen && (
                            <div className="mobile-more-menu" role="menu" aria-label="Builder options">
                                <button type="button" role="menuitem" disabled={!canUndo} onClick={() => { undo(); setMobileMenuOpen(false); }}>Undo</button>
                                <button type="button" role="menuitem" disabled={!canRedo} onClick={() => { redo(); setMobileMenuOpen(false); }}>Redo</button>
                                <button type="button" role="menuitem" onClick={() => { handleClearAll(); setMobileMenuOpen(false); }}>Clear All</button>
                                <button type="button" role="menuitem" onClick={() => { setIsPreview(true); setMobileMenuOpen(false); }}>Preview</button>
                                <Link role="menuitem" to="/cms/sites" onClick={() => setMobileMenuOpen(false)}>My Websites</Link>
                                <button type="button" role="menuitem" onClick={() => {
                                    setMobileMenuOpen(false);
                                    setLeftPanelOpen(false);
                                    setRightPanelOpen(false);
                                    setSiteSettingsOpen(true);
                                }}>Site settings</button>
                                <div className="mobile-more-user"><CmsAuthBar /></div>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="builder-mobile-preview-toolbar">
                    <button type="button" className="btn btn-secondary" onClick={() => setIsPreview(false)}>Back to Editor</button>
                    <div className="device-switcher">
                        <button className={device === "desktop" ? "active" : ""} onClick={() => setDevice("desktop")}>Desktop</button>
                        <button className={device === "tablet" ? "active" : ""} onClick={() => setDevice("tablet")}>Tablet</button>
                        <button className={device === "mobile" ? "active" : ""} onClick={() => setDevice("mobile")}>Mobile</button>
                    </div>
                </div>
            )}

            <header className={`builder-header${isPreview ? " builder-header-preview" : ""}`}>
                <strong>WEBSITE BUILDER</strong>

                {isPreview && (
                    <div className="device-switcher device-switcher-center">
                        <button className={device === "desktop" ? "active" : ""} onClick={() => setDevice("desktop")}>Desktop</button>
                        <button className={device === "tablet" ? "active" : ""} onClick={() => setDevice("tablet")}>Tablet</button>
                        <button className={device === "mobile" ? "active" : ""} onClick={() => setDevice("mobile")}>Mobile</button>
                    </div>
                )}

                <div className="header-actions">
                    {!isPreview && <div className="desktop-site-fields">{renderSiteFields("desktop")}</div>}

                    {!isPreview && (
                        <Link to="/cms/sites" className="btn btn-secondary">My Websites</Link>
                    )}

                    {!isPreview && (
                        <button className="btn btn-secondary" onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)">
                            ↶ Undo
                        </button>
                    )}

                    {!isPreview && (
                        <button className="btn btn-secondary" onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)">
                            Redo ↷
                        </button>
                    )}

                    {!isPreview && (
                        <button className="btn btn-secondary" onClick={handleClearAll}>Clear All</button>
                    )}

                    {!isPreview && (
                        <button className="btn btn-primary" onClick={handleSave}>Save</button>
                    )}

                    {!isPreview && websiteId && (
                        <a
                            className="btn btn-secondary"
                            href={savedWebsiteDomain
                                ? `${window.location.origin}/s/${encodeURIComponent(savedWebsiteDomain)}`
                                : `/cms/site/${websiteId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            View live site
                        </a>
                    )}

                    <button className="btn btn-secondary" onClick={() => setIsPreview((prev) => !prev)}>
                        {isPreview ? "Back to Editor" : "Preview"}
                    </button>

                    <CmsAuthBar />
                </div>
            </header>

            {siteSettingsOpen && (
                <div className="mobile-sheet-backdrop" onMouseDown={(event) => {
                    if (event.target === event.currentTarget) setSiteSettingsOpen(false);
                }}>
                    <section className="mobile-site-settings-sheet" ref={siteSettingsRef} role="dialog" aria-modal="true" aria-labelledby="mobile-site-settings-title">
                        <div className="mobile-sheet-heading">
                            <h2 id="mobile-site-settings-title">Site settings</h2>
                            <button type="button" className="panel-x" aria-label="Close site settings" onClick={() => setSiteSettingsOpen(false)}>×</button>
                        </div>
                        {renderSiteFields("mobile")}
                        <button type="button" className="btn btn-primary" onClick={() => setSiteSettingsOpen(false)}>Done</button>
                    </section>
                </div>
            )}

            {isPreview ? (
                <div className="preview-wrapper">
                    <div className={`page-frame device-${device}`}>
                        {isNavbarAdded && (
                            <Navbar
                                data={navbar}
                                isSelected={false}
                                onSelect={() => { }}
                                isPreviewMode
                                onNavigate={handleNavigate}
                                currentPageId={currentPageId}
                            />
                        )}

                        <WebsitePreview websiteId={websiteId} />

                        {isFooterAdded && (
                            <Footer data={footer} isSelected={false} onSelect={() => { }} isPreviewMode onNavigate={handleNavigate} />
                        )}
                    </div>
                </div>
            ) : (
                <div
                    className={`builder-body ${leftPanelOpen ? "" : "left-closed"} ${rightPanelOpen ? "" : "right-closed"}`}
                >
                    <aside className="left-panel">
                        <Palette
                            isNavbarAdded={isNavbarAdded}
                            isFooterAdded={isFooterAdded}
                            panelOpen={leftPanelOpen}
                            onPanelOpenChange={(open) => {
                                setLeftPanelOpen(open);
                                if (open && window.matchMedia("(max-width: 768px) and (pointer: coarse)").matches) {
                                    setRightPanelOpen(false);
                                }
                            }}
                            pagesContent={
                                <PagesPanel
                                    pages={pages}
                                    currentPageId={currentPageId}
                                    onAddPage={addPage}
                                    onSelectPage={selectPage}
                                    onRenamePage={renamePage}
                                    onDeletePage={handleDeletePage}
                                    onReorderPages={reorderPages}
                                />
                            }
                        />
                        <div className="desktop-pages-panel">
                            <PagesPanel
                            pages={pages}
                            currentPageId={currentPageId}
                            onAddPage={addPage}
                            onSelectPage={selectPage}
                            onRenamePage={renamePage}
                            onDeletePage={handleDeletePage}
                            onReorderPages={reorderPages}
                        />
                        </div>
                    </aside>

                    <main className="editor-area">
                        <div className="editor-title editor-title-row">
                            <span>Canvas</span>

                            <div className="zoom-bar">
                                <button
                                    type="button"
                                    className="zoom-btn"
                                    onClick={() => zoomBy(-0.1)}
                                    disabled={zoom <= MIN_ZOOM}
                                    title="Zoom out (Ctrl + scroll)"
                                >
                                    −
                                </button>
                                <button type="button" className="zoom-value" onClick={() => setZoom(1)} title="Reset to 100%">
                                    {Math.round(zoom * 100)}%
                                </button>
                                <button
                                    type="button"
                                    className="zoom-btn"
                                    onClick={() => zoomBy(0.1)}
                                    disabled={zoom >= MAX_ZOOM}
                                    title="Zoom in (Ctrl + scroll)"
                                >
                                    +
                                </button>
                                <button type="button" className="zoom-fit" onClick={fitZoom} title="Fit the page to the screen">
                                    Fit
                                </button>
                            </div>
                        </div>

                        <div className="editor-wrapper" ref={editorWrapperRef}>
                            <div className="page-frame device-desktop" style={{ zoom }}>
                                {isNavbarAdded ? (
                                    <Navbar
                                        data={navbar}
                                        isSelected={selectedElement === "navbar"}
                                        onSelect={handleSelectNavbar}
                                        isPreviewMode={false}
                                        onNavigate={handleNavigate}
                                        currentPageId={currentPageId}
                                        onUpdateItemPosition={updateNavbarItemPosition}
                                    />
                                ) : (
                                    <div
                                        className={`outer-drop-zone ${isNavbarDragOver ? "outer-drop-zone-active" : ""}`}
                                        onDragOver={handleOuterDragOver}
                                        onDragEnter={() => setIsNavbarDragOver(true)}
                                        onDragLeave={() => setIsNavbarDragOver(false)}
                                        onDrop={handleNavbarDrop}
                                    >
                                        Drop Navbar here
                                    </div>
                                )}

                                <Editor />

                                {isFooterAdded ? (
                                    <Footer
                                        data={footer}
                                        isSelected={selectedElement === "footer"}
                                        onSelect={handleSelectFooter}
                                        isPreviewMode={false}
                                        onUpdateItemPosition={updateFooterItemPosition}
                                        dropArea={
                                            <DndContext sensors={dndSensors}>
                                                <SortableContext items={[FOOTER_SECTION_ID]}>
                                                    <Section section={footerSection} />
                                                </SortableContext>
                                            </DndContext>
                                        }
                                    />
                                ) : (
                                    <div
                                        className={`outer-drop-zone ${isFooterDragOver ? "outer-drop-zone-active" : ""}`}
                                        onDragOver={handleOuterDragOver}
                                        onDragEnter={() => setIsFooterDragOver(true)}
                                        onDragLeave={() => setIsFooterDragOver(false)}
                                        onDrop={handleFooterDrop}
                                    >
                                        Drop Footer here
                                    </div>
                                )}
                            </div>
                        </div>
                    </main>

                    <aside className={`right-panel ${showPropertiesPanel ? "" : "is-collapsed"}`}>
                        {showPropertiesPanel ? (
                            <>
                                <div className="panel-bar">
                                    <button
                                        type="button"
                                        className="panel-x"
                                        onClick={() => {
                                            setRightPanelOpen(false);
                                            if (window.matchMedia("(max-width: 768px) and (pointer: coarse)").matches) {
                                                selectComponent(null);
                                                setSelectedElement(null);
                                            }
                                        }}
                                        aria-label="Close properties panel"
                                        title="Close panel"
                                    >
                                        ×
                                    </button>
                                </div>

                                <PropertiesPanel
                                    navbar={navbar}
                                    footer={footer}
                                    selectedElement={selectedElement}
                                    pages={pages}
                                    onUpdateNavbar={updateNavbar}
                                    onUpdateFooter={updateFooter}
                                    onAddSocialLink={addSocialLink}
                                    onUpdateSocialLink={updateSocialLink}
                                    onRemoveSocialLink={removeSocialLink}
                                    onAddLink={addNavLink}
                                    onUpdateLink={updateNavLink}
                                    onRemoveLink={removeNavLink}
                                    onReorderLinks={reorderNavLinks}
                                    onAddSubLink={addSubLink}
                                    onUpdateSubLink={updateSubLink}
                                    onRemoveSubLink={removeSubLink}
                                />
                            </>
                        ) : (
                            <button
                                type="button"
                                className="panel-reopen"
                                onClick={() => setRightPanelOpen(true)}
                                aria-label="Open properties panel"
                                title="Open properties panel"
                            >
                                ‹
                            </button>
                        )}
                    </aside>

                    {selectedCanvasItem && (
                        <div className="touch-selection-actions" aria-label="Selected element actions">
                            <button type="button" onClick={() => moveSelected(-1)}>Move up</button>
                            <button type="button" onClick={() => moveSelected(1)}>Move down</button>
                            <button type="button" className="touch-delete-action" onClick={() => deleteComponent(selectedCanvasItem.id)}>Delete</button>
                        </div>
                    )}
                </div>
            )}
            {toast && <div className="builder-toast" role="status">{toast}</div>}
            {savedPreview && (
                <DevicePreviewModal
                    siteName={savedPreview.name}
                    siteUrl={savedPreview.siteUrl}
                    savedAt={savedPreview.savedAt}
                    onClose={closeSavedPreview}
                    preview={(previewDevice) => (
                        <div className={`page-frame device-${previewDevice}`}>
                            {isNavbarAdded && (
                                <Navbar
                                    data={navbar}
                                    isSelected={false}
                                    onSelect={() => { }}
                                    isPreviewMode
                                    onNavigate={handleNavigate}
                                    currentPageId={currentPageId}
                                />
                            )}
                            <WebsitePreview websiteId={websiteId} />
                            {isFooterAdded && (
                                <Footer data={footer} isSelected={false} onSelect={() => { }} isPreviewMode onNavigate={handleNavigate} />
                            )}
                        </div>
                    )}
                />
            )}
        </div>
    );
}

// Clears the previous account's saved editor data (navbar, footer, drafts) in
// this browser BEFORE the editor reads it, so a new login never starts from
// someone else's work. The editor is remounted (key) when the user changes.
function ConfigCMS() {
    const { loggedIn, userId } = useCmsUser();
    const [searchParams, setSearchParams] = useSearchParams();
    const id = loggedIn && userId ? String(userId) : "guest";
    const [readyFor, setReadyFor] = useState<string | null>(null);

    useEffect(() => {
        // "+ New Website" → start from a completely blank editor.
        if (searchParams.get("new")) {
            clearEditorSession();
            setSearchParams({}, { replace: true });   // remove ?new=1 from the address
        }
        if (id !== "guest") startEditorSessionFor(id);
        setReadyFor(id);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    if (readyFor !== id) return null;
    return <ConfigCMSInner key={id} />;
}

export default ConfigCMS;