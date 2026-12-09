/** Role-aware public and authenticated landing routes. */
export function getLoginPathForRole(
  role: string | null | undefined,
): string {
  switch (role) {
    case "AGENT":
      return "/agent/login";
    case "EXPORTER":
      return "/exporter/login";
    default:
      return "/login";
  }
}

/** Fallback used when the auth store has already been cleared. */
export function getLoginPathForPath(pathname: string): string {
  if (
    pathname === "/agent" ||
    pathname.startsWith("/agent/") ||
    pathname === "/agent-transits" ||
    pathname.startsWith("/agent-transits/")
  ) {
    return "/agent/login";
  }

  if (pathname === "/exporter" || pathname.startsWith("/exporter/")) {
    return "/exporter/login";
  }

  return "/login";
}

/** Authenticated landing page for each portal type. */
export function getHomePathForRole(
  role: string | null | undefined,
): string {
  switch (role) {
    case "AGENT":
      return "/agent-transits";
    case "EXPORTER":
      return "/exporter/quotations";
    default:
      return "/dashboard";
  }
}
