import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth/session";
import { getClassById, toClassView } from "@/lib/classes";
import { ClassForm } from "@/components/class-form";
import { updateClass } from "../../actions";

export default async function EditClassPage({ params }: PageProps<"/dashboard/teacher/classes/[id]/edit">) {
  const { id } = await params;
  const user = await requireUser(["teacher"]);
  const doc = await getClassById(id);
  if (!doc || String(doc.teacherId) !== user.id) notFound();
  const c = toClassView(doc, true);
  const t = await getTranslations("classForm");
  return (
    <section className="mx-auto max-w-2xl px-4 pt-8 sm:py-10">
      <h1 className="mb-6 text-2xl font-semibold sm:text-3xl">{t("editTitle")}</h1>
      <ClassForm action={updateClass.bind(null, c.id)} initial={c} />
    </section>
  );
}
