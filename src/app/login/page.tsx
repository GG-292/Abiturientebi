import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export default function LoginPage() {
  return (
    <div className="px-4 pb-16">
      <Suspense><AuthForm mode="login" /></Suspense>
    </div>
  );
}
