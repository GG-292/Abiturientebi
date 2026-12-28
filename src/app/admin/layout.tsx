import { getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth/session";
import { COLLECTION_KEYS } from "@/lib/admin/registry";
import { AdminNav } from "@/components/admin/admin-nav";

/** Every /admin page: admin check, then a side menu of the collections. */
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireUser(["admin"]);
  const t = await getTranslations("admin");
  const links = [
    { href: "/admin", label: t("overview") },
    ...COLLECTION_KEYS.map((key) => ({ href: `/admin/${key}`, label: t(`collection.${key}`) })),
  ];
  return (
    <div className="mx-auto grid max-w-[96rem] gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:py-10">
      <AdminNav label={t("nav")} heading={t("collections")} links={links} />
      <div className="flex min-w-0 flex-col gap-8">{children}</div>
    </div>
  );
}
