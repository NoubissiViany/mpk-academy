const endedSessions = new Set([
  "refresh_token_not_found",
  "refresh_token_already_used",
  "session_not_found",
  "session_expired",
]);

// Supabase Auth throws Error subclasses, while PostgREST also returns plain
// objects. Only classify known session failures, never a generic HTTP 400/401.
export function classifySessionError(error: unknown) {
  if (!error || typeof error !== "object") return;
  const { code, name, message, status } = error as {
    code?: unknown;
    name?: unknown;
    message?: unknown;
    status?: unknown;
  };
  if (typeof status === "number" && (status >= 500 || status === 429)) return;
  const text = typeof message === "string" ? message.toLowerCase() : "";
  if (
    name === "AuthSessionMissingError" ||
    (typeof code === "string" && endedSessions.has(code)) ||
    text.includes("jwt expired")
  )
    return "signed_out";

  // A claims rejection alone doesn't establish expiry. Keep it observable.
  if (
    code === "PGRST301" ||
    code === "PGRST303" ||
    code === "invalid_jwt" ||
    code === "bad_jwt"
  )
    return "invalid_jwt";

  if (text === "unauthorized" || text.includes("authentication required"))
    return "signed_out";
}
