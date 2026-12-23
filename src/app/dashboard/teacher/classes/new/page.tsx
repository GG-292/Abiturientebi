import { getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth/session";
import { ClassForm } from "@/components/class-form";
import { createClass } from "../actions";

export default async function NewClassPage() {
  await requireUser(["teacher"]);
  const t = await getTranslations("classForm");
  return (
    <section className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 sm:py-14">
      <h1 className="mb-8 text-3xl font-semibold sm:text-4xl">{t("newTitle")}</h1>
      <ClassForm action={createClass} />
    </section>
  );
}
