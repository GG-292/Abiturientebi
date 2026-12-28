import { getTranslations } from "next-intl/server";
import { ChartColumn, GraduationCap, Tag } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { connectDB } from "@/lib/db";
import { BusinessProfileModel, MAX_BUSINESS_IMAGES } from "@/models/Profiles";
import { DashboardShell } from "@/components/dashboard-shell";
import { BusinessGallery } from "@/components/uploads/business-gallery";

export default async function BusinessDashboard() {
  const user = await requireUser(["business"]);
  await connectDB();
  const [t, profile] = await Promise.all([
    getTranslations("dashboard.business"),
    BusinessProfileModel.findOne({ userId: user.id }).select("images").lean(),
  ]);
  const images = (profile?.images ?? []).map((i) => ({ id: String(i._id), url: i.url }));
  const items = [
    { key: "teachers", icon: GraduationCap },
    { key: "offers", icon: Tag },
    { key: "stats", icon: ChartColumn },
  ] as const;
  return (
    <DashboardShell user={user} title={t("title")} sections={items.map((i) => ({ label: t(i.key), icon: i.icon }))}>
      <BusinessGallery initial={images} max={MAX_BUSINESS_IMAGES} />
    </DashboardShell>
  );
}
