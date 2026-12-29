"use client";

import { useTranslate } from "@/i18n/language";

import { ContentMetrics, SystemMonitoring } from "../_components/monitoring";
import { Heading } from "../_components/ui";

export default function MonitoringPage() {
  const t = useTranslate();
  return <>
    <Heading title={t("Monitoring")} description={t("Check service readiness, browser response times and current content counts.")} />
    <SystemMonitoring />
    <ContentMetrics />
  </>;
}
