import { api } from "@/lib/axios";
import type {
  DashboardSummary,
  DueReviewsResponse,
  LatestReadingResponse,
  LatestWritingResponse,
  ReadingAccuracyResponse,
  ReadingTrendResponse,
  ReviewsResponse,
  StudyTimeResponse,
} from "./types";

function params(timeZone: string) {
  return { timeZone };
}

export const dashboardApi = {
  summary: (timeZone: string) => api.get<DashboardSummary>("/api/dashboard/summary", { params: params(timeZone) }).then((r) => r.data),
  trend: (timeZone: string) => api.get<ReadingTrendResponse>("/api/dashboard/reading-trend", { params: params(timeZone) }).then((r) => r.data),
  accuracy: (timeZone: string) => api.get<ReadingAccuracyResponse>("/api/dashboard/reading-accuracy", { params: params(timeZone) }).then((r) => r.data),
  latestReading: (timeZone: string) => api.get<LatestReadingResponse>("/api/dashboard/latest-reading", { params: params(timeZone) }).then((r) => r.data),
  latestWriting: (timeZone: string) => api.get<LatestWritingResponse>("/api/dashboard/latest-writing", { params: params(timeZone) }).then((r) => r.data),
  reviews: (timeZone: string) => api.get<ReviewsResponse>("/api/dashboard/reviews", { params: params(timeZone) }).then((r) => r.data),
  studyTime: (timeZone: string) => api.get<StudyTimeResponse>("/api/dashboard/study-time", { params: params(timeZone) }).then((r) => r.data),
  dueReviews: (timeZone: string) => api.get<DueReviewsResponse>("/api/vocabulary/reviews/due", { params: { timeZone, page: 1, pageSize: 4 } }).then((r) => r.data),
  attempt: (attemptId: string) => api.get<{ passageId: string }>(`/api/attempts/${encodeURIComponent(attemptId)}`).then((r) => r.data),
  attemptResult: (attemptId: string) => api.get<{ passageId: string }>(`/api/attempts/${encodeURIComponent(attemptId)}/result`).then((r) => r.data),
};
