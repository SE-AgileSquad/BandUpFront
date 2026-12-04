export type ResumeInfo = { title: string; detail?: string };

// Stub until saved-work storage exists
export function readResumeInfo(_next: string): ResumeInfo | null {
    void _next;
    return null;
}
