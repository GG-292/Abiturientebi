import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export default function RegisterPage() {
  return (
    <div className="px-4 pb-16">
      <Suspense><AuthForm mode="register" /></Suspense>
    </div>
  );
}
