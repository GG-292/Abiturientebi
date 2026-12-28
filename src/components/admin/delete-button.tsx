"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { deleteDoc } from "@/app/admin/actions";

/** Delete with a confirm step. On failure the dialog stays open and says why. */
export function DeleteButton({
  collection,
  id,
  collectionLabel,
  isUsers,
}: {
  collection: string;
  id: string;
  collectionLabel: string;
  isUsers: boolean;
}) {
  const t = useTranslations("admin");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const onConfirm = () =>
    startTransition(async () => {
      setError(null);
      const res = await deleteDoc(collection, id).catch(() => ({ ok: false as const, error: "save_failed" }));
      if (res.ok) {
        setOpen(false);
        router.push(`/admin/${collection}`);
        router.refresh();
      } else {
        setError(res.error);
      }
    });

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return;
        setOpen(next);
        if (!next) setError(null);
      }}
    >
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        <Trash2 aria-hidden />
        {t("doc.delete")}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("doc.deleteTitle")}</AlertDialogTitle>
          <AlertDialogDescription>
            {isUsers ? t("doc.deleteUserBody") : t("doc.deleteBody", { collection: collectionLabel })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {t(`errors.${error}` as "errors.save_failed")}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>{t("doc.cancel")}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={pending} onClick={onConfirm}>
            {pending ? <Spinner aria-hidden /> : <Trash2 aria-hidden />}
            {pending ? t("doc.deleting") : t("doc.delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
