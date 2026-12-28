import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowLeft, Pencil } from "lucide-react";
import { getCollection } from "@/lib/admin/registry";
import { getDoc } from "@/lib/admin/data";
import { imageVariant } from "@/lib/image-url";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent } from "@/components/ui/card";
import { Value } from "@/components/admin/value";
import { DeleteButton } from "@/components/admin/delete-button";

type Image = { _id?: string; url: string };
const isImage = (v: unknown): v is Image => !!v && typeof v === "object" && typeof (v as Image).url === "string";

/** One document, every field, read-only; with edit and delete. */
export default async function AdminDocPage({ params }: PageProps<"/admin/[collection]/[id]">) {
  const { collection, id } = await params;
  const c = getCollection(collection);
  if (!c) notFound();
  const found = await getDoc(c, id);
  if (!found) notFound();
  const { row, labels } = found;
  const [t, locale] = await Promise.all([getTranslations("admin"), getLocale()]);
  const collectionLabel = t(`collection.${c.key}` as "collection.users");

  const titleField = c.fields.find((f) => f.name === c.title);
  const rawTitle = row[c.title];
  const heading =
    c.title === "_id"
      ? `${collectionLabel} …${id.slice(-6)}`
      : titleField?.kind === "objectId" && typeof rawTitle === "string"
        ? (labels[rawTitle] ?? rawTitle)
        : typeof rawTitle === "string" && rawTitle
          ? rawTitle
          : `${collectionLabel} …${id.slice(-6)}`;

  const avatar = c.key === "users" && isImage(row.avatar) ? row.avatar : null;
  const gallery = c.key === "business-profiles" && Array.isArray(row.images) ? row.images.filter(isImage) : [];

  return (
    <>
      <div>
        <ButtonLink variant="ghost" size="sm" href={`/admin/${c.key}`} className="-ml-3">
          <ArrowLeft aria-hidden />
          {t("doc.back", { collection: collectionLabel })}
        </ButtonLink>
      </div>

      <header className="flex flex-wrap items-center justify-between gap-6">
        <div className="flex min-w-0 items-center gap-4">
          {avatar && (
            // eslint-disable-next-line @next/next/no-img-element -- Cloudinary resizes and picks the format
            <img src={imageVariant(avatar.url, 128)} alt="" className="size-16 shrink-0 rounded-full border object-cover" />
          )}
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">{collectionLabel}</p>
            <h1 className="text-3xl font-semibold break-words sm:text-4xl">{heading}</h1>
            <code className="font-mono text-sm text-muted-foreground">{id}</code>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink variant="outline" href={`/admin/${c.key}/${id}/edit`}>
            <Pencil aria-hidden />
            {t("doc.edit")}
          </ButtonLink>
          <DeleteButton collection={c.key} id={id} collectionLabel={collectionLabel} isUsers={c.key === "users"} />
        </div>
      </header>

      {gallery.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {gallery.map((img, i) => (
            <li key={img._id ?? img.url} className="overflow-hidden rounded-lg border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary resizes and picks the format */}
              <img src={imageVariant(img.url, 320, 240)} alt={`${heading} ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
            </li>
          ))}
        </ul>
      )}

      <Card>
        <CardContent>
          <dl className="divide-y">
            {c.fields.map((f) => (
              <div key={f.name} className="grid gap-1 py-3 first:pt-0 last:pb-0 md:grid-cols-[14rem_1fr] md:gap-6">
                <dt className="font-mono text-sm text-muted-foreground break-all">{f.name}</dt>
                <dd className="min-w-0 text-base">
                  <Value
                    field={f}
                    value={row[f.name]}
                    labels={labels}
                    locale={locale}
                    emptyLabel={t("doc.empty")}
                    yes={t("doc.yes")}
                    no={t("doc.no")}
                  />
                </dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </>
  );
}
