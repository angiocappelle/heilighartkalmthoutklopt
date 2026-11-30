/** Outlook-aanmelding: gekend, nog in wachtrij, of een nieuwe aanvraag. */
export function outlookPath(known: boolean, pending: boolean): "in" | "wait" | "ask" {
  if (known) return "in";
  if (pending) return "wait";
  return "ask";
}
