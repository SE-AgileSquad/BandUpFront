"use client";

import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "./api";

export const dashboardKeys = {
  all: (learnerId: string, timeZone: string) => ["dashboard", learnerId, timeZone] as const,
  widget: (learnerId: string, timeZone: string, widget: string) => [...dashboardKeys.all(learnerId, timeZone), widget] as const,
};

export function getBrowserTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

export function useDashboardQueries(learnerId: string, timeZone: string) {
  const options = { enabled: Boolean(learnerId), refetchOnMount: "always" as const, retry: 1 };
  return {
    summary: useQuery({ ...options, queryKey: dashboardKeys.widget(learnerId, timeZone, "summary"), queryFn: () => dashboardApi.summary(timeZone) }),
    trend: useQuery({ ...options, queryKey: dashboardKeys.widget(learnerId, timeZone, "reading-trend"), queryFn: () => dashboardApi.trend(timeZone) }),
    accuracy: useQuery({ ...options, queryKey: dashboardKeys.widget(learnerId, timeZone, "reading-accuracy"), queryFn: () => dashboardApi.accuracy(timeZone) }),
    latestReading: useQuery({ ...options, queryKey: dashboardKeys.widget(learnerId, timeZone, "latest-reading"), queryFn: () => dashboardApi.latestReading(timeZone) }),
    latestWriting: useQuery({ ...options, queryKey: dashboardKeys.widget(learnerId, timeZone, "latest-writing"), queryFn: () => dashboardApi.latestWriting(timeZone) }),
    reviews: useQuery({ ...options, queryKey: dashboardKeys.widget(learnerId, timeZone, "reviews"), queryFn: () => dashboardApi.reviews(timeZone) }),
    studyTime: useQuery({ ...options, queryKey: dashboardKeys.widget(learnerId, timeZone, "study-time"), queryFn: () => dashboardApi.studyTime(timeZone) }),
    dueReviews: useQuery({ ...options, queryKey: dashboardKeys.widget(learnerId, timeZone, "due-reviews"), queryFn: () => dashboardApi.dueReviews(timeZone) }),
  };
}
