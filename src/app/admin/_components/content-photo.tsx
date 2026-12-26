"use client";

import { useTranslate } from "@/i18n/language";

import { useCallback, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/axios";
import { useAdminAction, writeAdmin } from "../_lib/api";
import type { AdminPhoto } from "../_lib/contracts";
import { Confirm, ErrorNotice, Field, Panel } from "./ui";

const types = ["image/jpeg", "image/png", "image/webp"];

export function useContentPhoto(path: string, photoId?: string | null) {
  const endpoint = `/api/admin/${path}/photo`;
  const image = useQuery({
    queryKey: ["admin-photo", path, photoId],
    queryFn: async ({ signal }) => (await api.get<Blob>(endpoint, { signal, responseType: "blob" })).data,
    enabled: Boolean(photoId),
    retry: false,
  });
  const preview = useCallback((element: HTMLImageElement | null) => {
    if (!element || !image.data) return;
    const url = URL.createObjectURL(image.data);
    element.src = url;
    return () => URL.revokeObjectURL(url);
  }, [image.data]);

  return { image, preview };
}

export function ContentPhoto({ path, photo, readOnly }: { path: string; photo?: Pick<AdminPhoto, "id"> | null; readOnly: boolean }) {
  const t = useTranslate();
  const [file, setFile] = useState<File | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const resource = path.split("/")[0];
  const endpoint = `/api/admin/${path}/photo`;
  const { image, preview } = useContentPhoto(path, photo?.id);
  const upload = useAdminAction(async (selected: File) => {
    const body = new FormData();
    body.append("file", selected);
    await api.post(endpoint, body, { headers: { "Content-Type": false }, timeout: 45000 });
  }, [resource], "Photo saved.", () => {
    setFile(null);
    if (input.current) input.current.value = "";
  });
  const remove = useAdminAction(() => writeAdmin("delete", `${path}/photo`), [resource], "Photo removed.");
  const invalid = file && (!types.includes(file.type) || !file.size || file.size > 5 * 1024 * 1024);
  const busy = upload.isPending || remove.isPending;

  return <Panel className="space-y-4">
    <div><h2 className="text-xl font-semibold">{t("Content photo")}</h2><p className="text-sm text-muted-foreground">{t("Optional image for this content.")}</p></div>
    {photo && image.data && <div className="overflow-hidden rounded-xl border bg-muted">
      {/* Object URLs are scoped to this authenticated image and revoked on cleanup. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={preview} alt={t("Current content photo")} className="max-h-64 w-full object-contain" />
    </div>}
    {photo && image.isPending && <p role="status" className="text-sm text-muted-foreground">{t("Loading photo…")}</p>}
    {photo && image.isError && <div className="grid gap-2"><ErrorNotice error={image.error} /><Button variant="outline" className="w-fit" onClick={() => void image.refetch()}>{t("Retry photo")}</Button></div>}
    {!photo && readOnly && <p className="text-sm text-muted-foreground">{t("No photo attached.")}</p>}
    {!readOnly && <form className="space-y-3" onSubmit={(event) => {
      event.preventDefault();
      if (file && !invalid && !busy) upload.mutate(file);
    }}>
      <Field label={photo ? t("Replacement photo") : t("Choose a photo")} name="file" error={upload.error} hint={t("JPEG, PNG or WebP up to 5 MB.")}>
        {(props) => <input {...props} type="file" accept={types.join(",")} disabled={busy} ref={input}
          onChange={(event) => { setFile(event.target.files?.[0] ?? null); upload.reset(); }} />}
      </Field>
      {invalid && <p role="alert" className="text-sm text-destructive">{t("Choose a nonempty JPEG, PNG or WebP image up to 5 MB.")}</p>}
      <ErrorNotice error={upload.error} omitFields={["file"]} />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={!file || Boolean(invalid) || busy}><ImagePlus aria-hidden />{upload.isPending ? t("Uploading…") : photo ? t("Replace photo") : t("Upload photo")}</Button>
        {photo && <Confirm label={t("Remove photo")} title={t("Remove this photo?")} description={t("The photo will be detached from this item.")}
          disabled={busy} destructive action={() => remove.mutateAsync()} />}
      </div>
    </form>}
  </Panel>;
}
