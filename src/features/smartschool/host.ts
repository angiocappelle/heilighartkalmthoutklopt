export function smartschoolHost(value: string): string {
  const host = value.trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0]?.split(":")[0] ?? "";
  if (!/^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?)*\.smartschool\.be$/.test(host)) {
    throw new Error("Gebruik het adres van jullie platform, zoals school.smartschool.be.");
  }
  return host;
}
