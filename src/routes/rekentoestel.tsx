import { createFileRoute } from "@tanstack/react-router";
import { CalculatorPage } from "@/features/calculator/page";

export const Route = createFileRoute("/rekentoestel")({
  head: () => ({ meta: [{ title: "Rekentoestel — Klopt" }] }),
  component: CalculatorPage,
});
