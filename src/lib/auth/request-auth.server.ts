import { AsyncLocalStorage } from "node:async_hooks";

export const requestAuth = new AsyncLocalStorage<{ userId: string; sessionId: string }>();
