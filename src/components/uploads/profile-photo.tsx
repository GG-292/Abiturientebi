"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Camera, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { initials } from "@/lib/format";
import { imageVariant } from "@/lib/image-url";
import { ACCEPT, checkFile, sendDelete, sendImage, type UploadError } from "./upload-client";

/**
 * The signed-in user's picture with change/remove controls.
 * `kind` only changes the wording: businesses upload a logo, everyone else a photo.
 */
export function ProfilePhoto({ name, avatarUrl, kind }: { name: string; avatarUrl: string | null; kind: "photo" | "logo" }) {
  const t = useTranslations("uploads");
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(avatarUrl);
  const [busy, setBusy] = useState<"upload" | "remove" | null>(null);
  const [error, setError] = useState<UploadError | null>(null);

  async function onPick(file: File | undefined) {
    if (input.current) input.current.value = ""; // picking the same file again still fires
    if (!file) return;
    const bad = checkFile(file);
    setError(bad);
    if (bad) return;
    setBusy("upload");
    const res = await sendImage<{ avatarUrl: string }>("/api/me/avatar", file);
    setBusy(null);
    if ("error" in res) return setError(res.error);
    setUrl(res.data.avatarUrl);
    router.refresh();
  }

  async function onRemove() {
    setError(null);
    setBusy("remove");
    const res = await sendDelete<{ avatarUrl: null }>("/api/me/avatar");
    setBusy(null);
    if ("error" in res) return setError(res.error);
    setUrl(null);
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar className="size-20 sm:size-24" aria-hidden>
        {url && <AvatarImage src={imageVariant(url, 192)} alt="" />}
        <AvatarFallback className="text-2xl">{initials(name)}</AvatarFallback>
      </Avatar>
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" disabled={!!busy} onClick={() => input.current?.click()}>
            {busy === "upload" ? <Spinner aria-hidden /> : <Camera aria-hidden />}
            {busy === "upload" ? t("uploading") : url ? t(`${kind}.change`) : t(`${kind}.add`)}
          </Button>
          {url && (
            <Button variant="ghost" size="sm" disabled={!!busy} onClick={onRemove}>
              {busy === "remove" ? <Spinner aria-hidden /> : <Trash2 aria-hidden />}
              {t(`${kind}.remove`)}
            </Button>
          )}
        </div>
        <p className="text-sm text-muted-foreground">{t("hint")}</p>
        {error && <p role="alert" className="text-sm text-destructive">{t(`errors.${error}`)}</p>}
      </div>
      <Input
        ref={input}
        type="file"
        accept={ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-label={t(`${kind}.add`)}
        onChange={(e) => onPick(e.target.files?.[0])}
      />
    </div>
  );
}
