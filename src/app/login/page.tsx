import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { DemoAccounts } from "@/components/demo-accounts";
import { DEMO_ACCOUNTS, isMockMode, mockStore } from "@/lib/mock/store";

export default function LoginPage() {
  const demo = isMockMode()
    ? DEMO_ACCOUNTS.map((a) => ({ ...a, name: mockStore().users.find((u) => u.id === a.id)?.name ?? a.id }))
    : null;
  return (
    <div className="min-h-[calc(100dvh-5.5rem)] px-4 pb-12">
      <Suspense><AuthForm mode="login" /></Suspense>
      {demo && <DemoAccounts accounts={demo} />}
    </div>
  );
}
