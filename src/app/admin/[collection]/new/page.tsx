import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { getCollection } from "@/lib/admin/registry";
import { toFormValues } from "@/lib/admin/data";
import { DocForm } from "@/components/admin/doc-form";
import { ButtonLink } from "@/components/ui/button-link";

export default async function NewDocPage({ params }: PageProps<"/admin/[collection]/new">) {
  const { collection } = await params;
  const c = getCollection(collection);
  if (!c) notFound();
  const t = await getTranslations("admin");
  const label = t(`collection.${c.key}` as "collection.users");
  return (
    <>
      <header className="flex flex-col items-start gap-3">
        <ButtonLink variant="ghost" size="sm" href={`/admin/${c.key}`} className="-ml-3">
          <ArrowLeft aria-hidden />
          {t("doc.back", { collection: label })}
        </ButtonLink>
        <h1 className="text-3xl font-semibold sm:text-4xl">{t("doc.newTitle", { collection: label })}</h1>
      </header>
      <DocForm collection={c.key} fields={c.fields} initial={toFormValues(c.fields, null)} mode="create" isUsers={c.key === "users"} />
    </>
  );
}
