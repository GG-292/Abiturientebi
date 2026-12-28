import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { getCollection } from "@/lib/admin/registry";
import { getDoc, toFormValues } from "@/lib/admin/data";
import { DocForm } from "@/components/admin/doc-form";
import { ButtonLink } from "@/components/ui/button-link";

export default async function EditDocPage({ params }: PageProps<"/admin/[collection]/[id]/edit">) {
  const { collection, id } = await params;
  const c = getCollection(collection);
  if (!c) notFound();
  const found = await getDoc(c, id);
  if (!found) notFound();
  const t = await getTranslations("admin");
  const titleValue = found.row[c.title];
  const name = typeof titleValue === "string" && titleValue ? (found.labels[titleValue] ?? titleValue) : id;
  return (
    <>
      <header className="flex flex-col items-start gap-3">
        <ButtonLink variant="ghost" size="sm" href={`/admin/${c.key}/${id}`} className="-ml-3">
          <ArrowLeft aria-hidden />
          {t("doc.view")}
        </ButtonLink>
        <h1 className="text-3xl font-semibold break-words sm:text-4xl">{t("doc.editTitle", { name })}</h1>
      </header>
      <DocForm collection={c.key} fields={c.fields} initial={toFormValues(c.fields, found.row)} mode="edit" id={id} isUsers={c.key === "users"} />
    </>
  );
}
