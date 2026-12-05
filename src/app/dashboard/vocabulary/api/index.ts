import { env } from "@/config/env";
import { vocabularyApi as realApi } from "./vocabulary.api";
import { vocabularyMockApi } from "./vocabulary.mock";

export const vocabularyClient = env.useMockApi ? vocabularyMockApi : realApi;
