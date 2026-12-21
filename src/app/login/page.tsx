import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export default function LoginPage() {
  return (
    <div className="min-h-[calc(100dvh-5.5rem)] px-4 pb-12">
      <Suspense><AuthForm mode="login" /></Suspense>
    </div>
  );
}
