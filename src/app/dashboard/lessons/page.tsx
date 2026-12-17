import { PageTitle } from "@/components/dashboard/page-title";
import { DASHBOARD_PAGE_TITLES, pageMetadata } from "@/constants/dashboard-nav";
import { Suspense } from "react";
import { LessonsView, LessonsViewSkeleton } from "./components/lessons-view";

export const metadata = pageMetadata(DASHBOARD_PAGE_TITLES.lessons);

export default function LessonsPage() {
    return (
        <>
            <div className="sticky top-0 z-20 -mx-4 bg-transparent px-4 lg:-mx-10 lg:px-10">
                <PageTitle
                    title={DASHBOARD_PAGE_TITLES.lessons}
                    description="Learn key IELTS strategies with short, focused lessons."
                />
            </div>
            <Suspense fallback={<LessonsViewSkeleton />}>
                <LessonsView />
            </Suspense>
        </>
    );
}
