import { EDITOR_LIMITS } from "../constants/editor";

export type CounterState = "ok" | "under" | "over";

export function counterState(count: number): CounterState {
    if (count === 0) return "ok";
    if (count < EDITOR_LIMITS.minWords) return "under";
    if (count > EDITOR_LIMITS.maxWords) return "over";
    return "ok";
}