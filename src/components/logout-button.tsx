"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export function LogoutButton({
  label,
  variant = "ghost",
  size = "default",
  className,
  onDone,
}: {
  label: string;
  variant?: "ghost" | "outline";
  size?: "default" | "lg";
  className?: string;
  onDone?: () => void;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      disabled={pending}
      onClick={async () => {
        setPending(true);
        await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
        setPending(false);
        onDone?.();
        router.push("/");
        router.refresh();
      }}
    >
      {pending ? <Spinner aria-hidden /> : <LogOut aria-hidden />}
      {label}
    </Button>
  );
}
