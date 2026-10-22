/** Shared by the signup form and the server, so a short password cannot slip past the page. */
export function passwordProblem(value: string): string | null {
  if (value.length < 10 || value.length > 200 || !/[A-Za-z]/.test(value) || !/\d/.test(value)) {
    return "Kies minstens 10 tekens, met een letter en een cijfer.";
  }
  return null;
}
