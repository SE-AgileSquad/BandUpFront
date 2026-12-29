import { env } from "@/config/env";
import { listeningMockApi } from "../mock/listening.mock";
import { realListeningApi } from "./listening.api";
import type { ListeningApi } from "../types";

export const listeningApi: ListeningApi = env.useMockApi ? listeningMockApi : realListeningApi;
export { listeningAudioUrl, listeningPhotoUrl } from "./listening.api";
