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
    <section className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 sm:py-14">
      <h1 className="mb-8 text-3xl font-semibold sm:text-4xl">{t("editTitle")}</h1>
      <ClassForm action={updateClass.bind(null, c.id)} initial={c} />
    </section>
  );
}
