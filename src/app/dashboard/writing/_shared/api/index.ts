import { env } from "@/config/env";
import { WritingApi } from "../types";
import { writingApi as realApi } from "./writing.api";
import { writingMockApi } from "./writing.mock";

export const writingApi: WritingApi = env.useMockApi ? writingMockApi : realApi;