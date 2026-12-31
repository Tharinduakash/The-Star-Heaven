import { notFound } from "next/navigation";
import { ContentEditor } from "@/admin/components/ContentEditor";
import { editorSection } from "@/admin/editor-config";
import { isContentKey } from "@/content/schema";
import { requireAdmin } from "@/lib/server/auth";
import { getSectionForEdit } from "@/lib/server/content";

export const instant = false;

export default async function ContentPage({ params }: PageProps<"/admin/content/[key]">) {
  await requireAdmin();
  const { key } = await params;
  const section = editorSection(key);
  if (!section || !isContentKey(key)) notFound();

  const [current, services] = await Promise.all([getSectionForEdit(key), getSectionForEdit("services")]);

  return (
    <div>
      <p className="eyebrow text-gold">Website content</p>
      <h1 className="display mt-3 text-5xl">{section.label}</h1>
      <p className="mt-3 max-w-2xl text-sm text-haze">{section.description}</p>
      <ContentEditor
        sectionKey={section.key}
        initial={current.data}
        updatedAt={current.updatedAt?.toISOString() ?? null}
        isDefault={current.isDefault}
        services={services.data.map((s) => ({ value: s.id, label: s.name }))}
      />
    </div>
  );
}
