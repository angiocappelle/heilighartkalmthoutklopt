import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/features/contacts/page";

export const Route = createFileRoute("/oudercontact")({
  head: () => ({ meta: [{ title: "Oudercontact — Klopt" }] }),
  component: ContactPage,
});
