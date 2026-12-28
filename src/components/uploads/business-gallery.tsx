"use client";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { imageVariant } from "@/lib/image-url";
import { ACCEPT, checkFile, sendDelete, sendImage, type UploadError } from "./upload-client";

type GalleryImage = { id: string; url: string };

/** The business's photo gallery: add up to `max` photos, remove any of them. */
export function BusinessGallery({ initial, max }: { initial: GalleryImage[]; max: number }) {
  const t = useTranslations("uploads");
  const input = useRef<HTMLInputElement>(null);
  const [images, setImages] = useState(initial);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [error, setError] = useState<UploadError | null>(null);
  const full = images.length >= max;

  async function onPick(file: File | undefined) {
    if (input.current) input.current.value = "";
    if (!file) return;
    const bad = checkFile(file);
    setError(bad);
    if (bad) return;
    setUploading(true);
    const res = await sendImage<{ images: GalleryImage[] }>("/api/business/images", file);
    setUploading(false);
    if ("error" in res) return setError(res.error);
    setImages(res.data.images);
  }

  async function onRemove(id: string) {
    setError(null);
    setRemoving(id);
    const res = await sendDelete<{ images: GalleryImage[] }>(`/api/business/images?id=${encodeURIComponent(id)}`);
    setRemoving(null);
    if ("error" in res) return setError(res.error);
    setImages(res.data.images);
  }

  return (
    <Card role="region" aria-labelledby="business-gallery">
      <CardHeader>
        <h2 id="business-gallery" className="text-2xl font-semibold">{t("gallery.title")}</h2>
        <CardDescription className="text-base text-pretty">{t("gallery.body", { max })}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {images.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((img, i) => (
              <li key={img.id} className="group relative overflow-hidden rounded-lg border bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary resizes and picks the format */}
                <img src={imageVariant(img.url, 480, 360)} alt={t("gallery.alt", { n: i + 1 })} className="aspect-[4/3] w-full object-cover" />
                <Button
                  variant="secondary"
                  size="icon-sm"
                  className="absolute top-2 right-2 shadow-sm"
                  disabled={removing === img.id}
                  aria-label={t("gallery.remove", { n: i + 1 })}
                  onClick={() => onRemove(img.id)}
                >
                  {removing === img.id ? <Spinner aria-hidden /> : <X aria-hidden />}
                </Button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" disabled={uploading || full} onClick={() => input.current?.click()}>
            {uploading ? <Spinner aria-hidden /> : <ImagePlus aria-hidden />}
            {uploading ? t("uploading") : t("gallery.add")}
          </Button>
          <p className="text-sm text-muted-foreground tabular-nums">{full ? t("gallery.full", { max }) : t("gallery.count", { n: images.length, max })}</p>
        </div>
        <p className="text-sm text-muted-foreground">{t("hint")}</p>
        {error && <p role="alert" className="text-sm text-destructive">{t(`errors.${error}`)}</p>}
        <Input
          ref={input}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          tabIndex={-1}
          aria-label={t("gallery.add")}
          onChange={(e) => onPick(e.target.files?.[0])}
        />
      </CardContent>
    </Card>
  );
}
