"use client";

import { useTranslate } from "@/i18n/language";

import { RecentContent, SessionActions } from "../_components/activity";
import { Heading, Panel } from "../_components/ui";

export default function ActivityPage() {
  const t = useTranslate();
  return <>
    <Heading title={t("Activity")} description={t("Review recent Reading and Writing updates and changes made during this admin session.")} />
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <Panel className="space-y-3"><h2 className="text-xl font-semibold">{t("Recent content updates")}</h2><RecentContent limit={10} /></Panel>
      <Panel className="space-y-3"><h2 className="text-xl font-semibold">{t("Session action log")}</h2>
        <p className="text-sm text-muted-foreground">{t("Confirmed changes from this tab since the last reload.")}</p><SessionActions />
      </Panel>
    </div>
  </>;
}
