"use client";

import { useTranslate } from "@/i18n/language";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, Filters, Heading, Pagination, Panel, Pending, Pill, QueryError } from "../_components/ui";
import { useAdminQuery } from "../_lib/api";
import type { Page, ParaphraseExercise } from "../_lib/contracts";

const filters = ["", "Draft", "Approved"].map((value) => ({ value, label: value || "All" }));

export default function ParaphrasePage() {
  const t = useTranslate();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const query = useAdminQuery<Page<ParaphraseExercise>>("paraphrase-exercises", { page, pageSize: 10, status: status || undefined });
  return <>
    <Heading title={t("Paraphrase exercises")} description={t("Write and review exercises for the Paraphrase Trainer.")} art="paraphrase" action={<Button asChild><Link href="/admin/paraphrase/new"><Plus aria-hidden />{t("New exercise")}</Link></Button>} />
    <Filters label={t("Exercise status")} choices={filters} value={status} onChange={(value) => { setStatus(value); setPage(1); }} />
    {query.isPending ? <Pending label={t("Loading exercises…")} /> : query.isError ?
      <QueryError error={query.error} retry={() => void query.refetch()} /> : <>
        {query.data.items.length ? <ul className="grid gap-3">
          {query.data.items.map((exercise) => <li key={exercise.id}><Panel className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 space-y-2">
              <Pill tone={exercise.isTrainerEligible ? "success" : exercise.status === "Draft" ? "warning" : "neutral"}>
                {exercise.trainerWithdrawnAt ? t("Withdrawn") : exercise.isTrainerEligible ? t("Trainer eligible") : exercise.status}
              </Pill>
              <h2 className="font-semibold wrap-break-word">{exercise.sourceSentence}</h2>
              <p className="text-sm wrap-break-word text-muted-foreground">{exercise.equivalentSentence}</p>
            </div>
            <Button asChild variant="outline"><Link href={`/admin/paraphrase/${exercise.id}`}>{exercise.status === "Draft" ? t("Edit draft") : t("View details")}</Link></Button>
          </Panel></li>)}
        </ul> : <Empty title={t("No exercises found")} />}
        <Pagination result={query.data} setPage={setPage} />
      </>}
  </>;
}
