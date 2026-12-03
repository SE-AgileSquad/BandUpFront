export type Segment = { text: string; mark: boolean };

type Range = { start: number; end: number };

export function buildSegments(text: string, ranges: Range[]): Segment[] {
    if (ranges.length === 0) return [{ text, mark: false }];

    const merged: Range[] = [];
    for (const range of [...ranges].sort((a, b) => a.start - b.start)) {
        const last = merged[merged.length - 1];
        if (last && range.start <= last.end) last.end = Math.max(last.end, range.end);
        else merged.push({ ...range });
    }

    const segments: Segment[] = [];
    let cursor = 0;
    for (const range of merged) {
        if (range.start > cursor) segments.push({ text: text.slice(cursor, range.start), mark: false });
        segments.push({ text: text.slice(range.start, range.end), mark: true });
        cursor = range.end;
    }
    if (cursor < text.length) segments.push({ text: text.slice(cursor), mark: false });
    return segments;
}