import { useState } from "react";
import { useBuilderStore, selectCurrentPageComponents, FOOTER_SECTION_ID } from "../../store/builder.store";
import { createTemplate } from "../../templates/templateService";
import type { TemplateChildSpec, TemplateSpec } from "../../templates/templateTypes";

function SaveAsTemplateButton() {
    const [busy, setBusy] = useState(false);

    // Section khud selected ho, ya uske andar ka koi item
    const section = useBuilderStore((s) =>
        selectCurrentPageComponents(s).find(
            (c) =>
                c.type === "Section" &&
                c.id !== FOOTER_SECTION_ID &&
                (c.id === s.selectedComponentId ||
                    c.children?.some((child) => child.id === s.selectedComponentId))
        )
    );

    const save = async () => {
        if (!section) {
            window.alert("Pehle canvas par kisi section par click karein.");
            return;
        }
        const name = window.prompt("Template ka naam likhein:")?.trim();
        if (!name) return;

        const spec: TemplateSpec = {
            canvasHeight: section.style.canvasHeight ?? 400,
            sectionStyle: {
                backgroundColor: section.style.backgroundColor,
                padding: section.style.padding,
            },
            children: (section.children ?? []).map((c) => ({
                type: c.type as TemplateChildSpec["type"],
                content: c.content,
                style: c.style,
                settings: c.settings,
            })),
        };

        setBusy(true);
        try {
            await createTemplate(name.slice(0, 150), spec);
            window.alert("Template save ho gaya. Templates > My templates mein dekhein.");
        } catch (err) {
            window.alert(err instanceof Error ? err.message : "Template save nahi hua.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <button
            type="button"
            onClick={save}
            disabled={busy}
            style={{
                width: "100%", flexShrink: 0, padding: 10, margin: "0 0 10px", border: "none",
                borderRadius: 8, background: "#4f46e5", color: "#fff", fontWeight: 600, cursor: "pointer",
            }}
        >
            {busy ? "Saving..." : "Save as Template"}
        </button>
    );
}

export default SaveAsTemplateButton;