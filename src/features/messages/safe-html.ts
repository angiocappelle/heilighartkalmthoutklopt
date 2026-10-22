import { cleanHtml } from "@/features/messages/clean-html";

/** Second check in the browser, so a message cannot run script in a leerkracht-account. */
export function safeHtml(input: string): string {
  return cleanHtml(input);
}
