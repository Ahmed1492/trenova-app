// The Wix session (visitor or member refresh token) lives in this cookie.
// It has an app-specific name because browsers share cookies between every app
// on the same host (all localhost ports), and a generic "refreshToken" cookie
// from another local app was being read as ours, so the guest cart was lost.
export const SESSION_COOKIE = "trenova_wix_session";

// Returns { value, role } for a cookie we wrote, or null for anything else.
export const parseSession = (raw) => {
  try {
    const parsed = JSON.parse(raw || "");
    if (
      parsed &&
      typeof parsed.value === "string" &&
      parsed.value.length > 0 &&
      (parsed.role === "visitor" || parsed.role === "member")
    ) {
      return parsed;
    }
  } catch {}
  return null;
};
