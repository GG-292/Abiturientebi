import { getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth/session";
import { ClassForm } from "@/components/class-form";
import { createClass } from "../actions";

export default async function NewClassPage() {
  await requireUser(["teacher"]);
  const t = await getTranslations("classForm");
  return (
    <section className="mx-auto max-w-2xl px-4 pt-8 sm:py-10">
      <h1 className="mb-6 text-2xl font-semibold sm:text-3xl">{t("newTitle")}</h1>
      <ClassForm action={createClass} />
    </section>
  );
}
