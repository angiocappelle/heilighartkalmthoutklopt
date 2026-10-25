const key = "klopt-kind";

/** Which child a parent last chose. Empty on the server and in a fresh tab. */
export function rememberedChild(): string {
  try {
    return sessionStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function rememberChild(id: string) {
  try {
    if (id) sessionStorage.setItem(key, id);
    else sessionStorage.removeItem(key);
  } catch {
    /* private mode */
  }
}
