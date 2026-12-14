import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { buttonVariants } from "@/components/ui/button";

export default async function Home() {
  const t = await getTranslations("home");
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-start gap-6 px-4 py-16 sm:py-24">
      <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-balance">{t("title")}</h1>
      <p className="text-lg text-muted-foreground text-pretty">{t("subtitle")}</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/classes" className={buttonVariants({ size: "lg" })}>{t("browse")}</Link>
        <Link href="/register?role=teacher" className={buttonVariants({ size: "lg", variant: "outline" })}>{t("teach")}</Link>
      </div>
    </section>
  );
}
