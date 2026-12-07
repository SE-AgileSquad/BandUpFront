import {
    PatternCircles,
    PatternHexagons,
    PatternLines,
    PatternWaves,
} from "@visx/pattern";

type SeededPatternProps = {
    seed: string;
    id: string;
    viewBoxHeight?: number;
};

export function SeededPattern({ seed: seedText, id, viewBoxHeight = 360 }: SeededPatternProps) {
    const viewBoxWidth = 300;
    let hash = 3166136261;
    for (const character of seedText.normalize("NFKC").trim().toLowerCase()) {
        hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
    }

    const seed = hash >>> 0;
    const hue = seed % 360;
    const patternIndex = (seed >>> 8) % 4;
    const patternId = `seeded-pattern-${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
    const stroke = `hsl(${hue} 78% 54% / 0.22)`;
    const background = `hsl(${(hue + 36) % 360} 80% 58% / 0.055)`;

    return (
        <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full"
            viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
            preserveAspectRatio="xMidYMid slice"
            focusable="false"
        >
            <rect width={viewBoxWidth} height={viewBoxHeight} fill={background} />
            {patternIndex === 0 && (
                <PatternCircles
                    id={patternId}
                    width={20}
                    height={20}
                    radius={1.2}
                    fill={stroke}
                />
            )}
            {patternIndex === 1 && (
                <PatternLines
                    id={patternId}
                    width={22}
                    height={22}
                    orientation={["diagonal"]}
                    stroke={stroke}
                    strokeWidth={1}
                />
            )}
            {patternIndex === 2 && (
                <PatternWaves
                    id={patternId}
                    width={34}
                    height={18}
                    stroke={stroke}
                    strokeWidth={1.2}
                />
            )}
            {patternIndex === 3 && (
                <PatternHexagons
                    id={patternId}
                    height={15}
                    size={8}
                    stroke={stroke}
                    strokeWidth={0.8}
                />
            )}
            <rect width={viewBoxWidth} height={viewBoxHeight} fill={`url(#${patternId})`} />
        </svg>
    );
}
