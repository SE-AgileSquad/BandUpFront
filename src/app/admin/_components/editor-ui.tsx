"use client";

import { useTranslate } from "@/i18n/language";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ErrorNotice, Heading, Panel, Pending, QueryError, StatusPill } from "./ui";
import type { Status } from "../_lib/contracts";

const editorArt = {
  passage: "passages",
  lesson: "lessons",
  prompt: "writing",
  "writing prompt": "writing",
} as const;

export function EditorHeading({ resource, back, title, status, children }: {
  resource: keyof typeof editorArt; back: { href: string; label: string }; title?: string; status?: Status; children?: ReactNode;
}) {
  const t = useTranslate();
  return <>
    <Heading title={title ?? t("New {0}", resource)} back={back} action={status && <StatusPill status={status} />} art={editorArt[resource]} />
    {children}
  </>;
}

export function EditorLoading({ resource, back, error, retry }: {
  resource: keyof typeof editorArt; back: { href: string; label: string }; error: unknown; retry: () => void;
}) {
  const t = useTranslate();
  return <>
    <EditorHeading title={t("View {0}", resource)} resource={resource} back={back} />
    {error ? <QueryError error={error} retry={retry} /> : <Pending label={t("Loading {0}…", resource)} />}
  </>;
}

export function SaveButton({ pending, disabled, children }: { pending: boolean; disabled?: boolean; children: ReactNode }) {
  const t = useTranslate();
  return <Button type="submit" className="h-11 rounded-xl bg-[#6341e8]" disabled={pending || disabled}>{pending ? t("Saving…") : children}</Button>;
}

export function EditorFeedback({ error, fields, children }: { error?: unknown; fields?: string[]; children?: ReactNode }) {
  return <div className="space-y-3"><ErrorNotice error={error} omitFields={fields} />{children}</div>;
}

export function Preview({ title, text }: { title: string; text: string }) {
  return <Panel className="space-y-3 bg-passage">
    <h2 className="text-lg font-semibold">{title}</h2>
    <p className="font-serif text-base leading-7 wrap-break-word whitespace-pre-wrap">{text}</p>
  </Panel>;
}
